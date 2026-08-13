// Registration lives in its own module rather than inline in main.ts.
// Not just tidiness: the very first fetch a page makes is never
// controlled by a worker it registers in that same load (the worker
// installs asynchronously, after that fetch already went out) - keeping
// registration decoupled from "the code that wants to use it" is a
// reminder of that ordering, not just a style preference.

const SW_PATH = '/sw.js';

let availabilityCache: Promise<boolean> | null = null;

// Checks two independent things: does this browser support Service
// Workers at all, and does this specific deployment actually serve
// /sw.js. The second one matters because a developer might strip the
// worker from their build, or a reverse proxy might swallow the path -
// in either case a HEAD request either 404s or (worse, on some SPA
// server configs) falls through to index.html with a 200, so the
// content-type check guards against that false positive.
export function isWorkerAvailable(): Promise<boolean> {
  if (availabilityCache) return availabilityCache;

  availabilityCache = (async () => {
    if (!('serviceWorker' in navigator)) return false;
    try {
      const res = await fetch(SW_PATH, { method: 'GET', cache: 'no-store' });
      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') ?? '';
      return contentType.includes('javascript');
    } catch {
      return false;
    }
  })();

  return availabilityCache;
}

export async function registerEchoWorker(): Promise<{ registration: ServiceWorkerRegistration; controlled: boolean } | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const hadControllerBefore = !!navigator.serviceWorker.controller;
    const registration = await navigator.serviceWorker.register(SW_PATH, { scope: '/' });
    await navigator.serviceWorker.ready;

    // navigator.serviceWorker.ready resolving means the registration has
    // an active worker - it does not guarantee THIS page has been
    // assigned as controlled yet. clients.claim() completing and the
    // browser assigning this page as controlled are separate async
    // steps, and how long that gap takes is not consistent across
    // browser engines - it's been observed to occasionally outlast a
    // reasonable timeout in WebKit specifically. Waiting longer isn't a
    // reliable fix, because there's no upper bound guaranteed by the
    // spec. What IS reliable: a worker that's already installed+active
    // controls a page from the very start of its next load, no race at
    // all - so if we timeout still uncontrolled, reload once rather than
    // silently proceeding as if interception is active when it isn't.
    if (!hadControllerBefore && !navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
        setTimeout(resolve, 2000);
      });
    }

    const controlled = !!navigator.serviceWorker.controller;
    return { registration, controlled };
  } catch {
    return null;
  }
}

function withController<T>(fn: (controller: ServiceWorker) => T): T | null {
  const controller = navigator.serviceWorker?.controller;
  return controller ? fn(controller) : null;
}

export function setEchoEnabled(enabled: boolean): void {
  withController((c) => c.postMessage({ type: 'set-echo-enabled', payload: enabled }));
}

export function requestStatus(): void {
  withController((c) => c.postMessage({ type: 'get-status' }));
}

export function onWorkerMessage(handler: (data: { type: string; payload?: unknown }) => void): () => void {
  const listener = (event: MessageEvent) => handler(event.data);
  navigator.serviceWorker?.addEventListener('message', listener);
  return () => navigator.serviceWorker?.removeEventListener('message', listener);
}
