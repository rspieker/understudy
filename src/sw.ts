// Runs in the Service Worker global scope - bundled by esbuild as a
// classic (non-module) script.
//
// v1 scope: tier-1 echo only. Any request the app itself tags as an
// API-under-test call (via ECHO_TAG_HEADER) gets reflected back as
// { method, path, query, headers, body } instead of hitting the network.
// Everything else passes through untouched.
//
// Ownership: the PAGE is the single source of truth for whether echo mode
// is on - it's the thing with a UI, and its state lives in localStorage.
// This worker holds no persisted copy of its own. It only wakes up for a
// fetch or message event, and both of those always come from an already-
// open, reachable page - so instead of self-persisting state to survive
// being idle-killed and restarted, it just asks the requesting page
// directly the moment it actually needs an answer it doesn't have yet.
// echoEnabled starts as `null` (unknown) on every fresh worker process
// start, whether that's the very first activation or a restart after
// being killed for idling.

declare const self: ServiceWorkerGlobalScope;

const ECHO_TAG_HEADER = 'x-understudy-echo';

let echoEnabled: boolean | null = null;
let pendingResolvers: Array<(value: boolean) => void> = [];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data as { type?: string; payload?: unknown } | undefined;
  if (data?.type === 'set-echo-enabled') {
    echoEnabled = !!data.payload;
    pendingResolvers.forEach((resolve) => resolve(echoEnabled as boolean));
    pendingResolvers = [];
    event.source?.postMessage({ type: 'sw-ack', payload: { echoEnabled } });
  } else if (data?.type === 'get-status') {
    event.source?.postMessage({ type: 'sw-status', payload: { echoEnabled: echoEnabled ?? false } });
  }
});

// If we don't yet know the mode, ask the exact client that made this
// request - it's guaranteed reachable, since it's the one asking right
// now. Falls back to "don't echo" (real network) if nothing replies in
// time, since a real failed/odd response is a more honest signal than a
// fabricated echo standing in for a real backend that was never asked.
async function resolveEchoDecision(clientId: string): Promise<boolean> {
  if (echoEnabled !== null) return echoEnabled;

  const client = await self.clients.get(clientId);
  if (!client) return false;

  return new Promise<boolean>((resolve) => {
    const timeout = setTimeout(() => resolve(false), 1000);
    pendingResolvers.push((value) => {
      clearTimeout(timeout);
      resolve(value);
    });
    client.postMessage({ type: 'sw-query-mode' });
  });
}

self.addEventListener('fetch', (event) => {
  if (!event.request.headers.has(ECHO_TAG_HEADER)) return;

  const url = new URL(event.request.url);

  event.respondWith(
    resolveEchoDecision(event.clientId)
      .then((shouldEcho) => (shouldEcho ? buildEchoResponse(event.request, url) : fetch(event.request)))
      .catch(() => fetch(event.request)),
  );
});

async function buildEchoResponse(request: Request, url: URL): Promise<Response> {
  const headers: Record<string, string> = {};
  request.headers.forEach((v, k) => (headers[k] = v));
  delete headers[ECHO_TAG_HEADER]; // internal marker, not part of the request being tested

  let body: unknown = null;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const text = await request.text();
    body = text || null;
    if (text && (headers['content-type'] ?? '').includes('json')) {
      try {
        body = JSON.parse(text);
      } catch {
        // keep as raw string
      }
    }
  }

  const payload = {
    method: request.method,
    path: url.pathname,
    query: Object.fromEntries(url.searchParams),
    headers,
    body,
    source: 'service-worker',
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
