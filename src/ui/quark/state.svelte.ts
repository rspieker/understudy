import {
  parseSpec,
  groupByTag,
  type Endpoint,
  type EndpointGroup,
  type OpenApiDocument,
} from './openapi';
import {
  getHistory,
  addHistoryEntry,
  loadStoredSpec,
  saveSpec,
  getStoredTheme,
  setStoredTheme,
  type HistoryEntry,
  type StoredSpec,
  type Theme,
} from './storage';
import { DEMO_SPEC } from './demo-spec';
import { settingsState } from './settings.svelte';

const ECHO_TAG_HEADER = 'x-understudy-echo';

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

class AppState {
  theme = $state<Theme>(getStoredTheme() ?? (systemPrefersDark() ? 'dark' : 'light'));

  specDoc = $state<OpenApiDocument | null>(null);
  specLabel = $state<string>('');
  specSource = $state<StoredSpec['source'] | null>(null);
  specError = $state<string | null>(null);

  activeKey = $state<string | null>(null);

  // per-endpoint transient run state, keyed by endpoint key
  runState = $state<Record<string, { loading: boolean; entry: HistoryEntry | null }>>({});

  // History is loaded from localStorage into real $state here, rather
  // than components reading localStorage directly inside a $derived.
  // localStorage reads are invisible to Svelte's reactivity system - it
  // has no way to know a raw getItem() call should be re-run when
  // something else writes to storage, so a $derived wrapping one only
  // ever reflects whatever it computed at first render.
  historyByKey = $state<Record<string, HistoryEntry[]>>({});

  endpoints = $derived<Endpoint[]>(this.specDoc ? parseSpec(this.specDoc) : []);
  groups = $derived<EndpointGroup[]>(groupByTag(this.endpoints));

  constructor() {
    const stored = loadStoredSpec();
    if (stored) {
      this.applySpecText(stored.text, stored.source, stored.label);
    }
  }

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    setStoredTheme(this.theme);
  }

  private applySpecText(text: string, source: StoredSpec['source'], label: string): boolean {
    try {
      const doc = JSON.parse(text) as OpenApiDocument;
      if (!doc.paths) throw new Error('No "paths" found in document');
      this.specDoc = doc;
      this.specLabel = label;
      this.specSource = source;
      this.specError = null;
      saveSpec({ source, label, text });
      return true;
    } catch (err) {
      this.specError = err instanceof Error ? err.message : 'Failed to parse spec';
      return false;
    }
  }

  loadFromText(text: string, label = 'Pasted spec') {
    return this.applySpecText(text, 'paste', label);
  }

  async loadFromUrl(url: string) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const text = await res.text();
      return this.applySpecText(text, 'url', url);
    } catch (err) {
      this.specError = err instanceof Error ? err.message : 'Failed to fetch spec';
      return false;
    }
  }

  async loadFromFile(file: File) {
    const text = await file.text();
    return this.applySpecText(text, 'file', file.name);
  }

  loadDemo() {
    this.applySpecText(JSON.stringify(DEMO_SPEC), 'demo', 'Demo petstore API');
  }

  // Only meaningful for a URL-sourced spec - re-fetches the same URL,
  // useful while actively iterating on a backend's spec. Paste/file/demo
  // sources have nothing external to re-fetch.
  async refreshSpec() {
    if (this.specSource === 'url') {
      await this.loadFromUrl(this.specLabel);
    }
  }

  changeSpec() {
    this.specDoc = null;
    this.specLabel = '';
    this.specSource = null;
    this.specError = null;
    this.activeKey = null;
  }

  toggleEndpoint(key: string) {
    this.activeKey = this.activeKey === key ? null : key;
  }

  // Populates historyByKey[key] from localStorage if not already loaded.
  // Called from an $effect on mount in RunPanel - writing to $state
  // during a $derived's evaluation is the kind of side effect Svelte 5
  // warns against, so this is intentionally separate from any derived
  // read of historyByKey itself.
  ensureHistoryLoaded(key: string) {
    if (!(key in this.historyByKey)) {
      this.historyByKey[key] = getHistory(key);
    }
  }

  async runRequest(endpoint: Endpoint, opts: {
    pathParams: Record<string, string>;
    queryParams: Record<string, string>;
    headers: Record<string, string>;
    body?: string;
  }) {
    const key = endpoint.key;
    this.runState[key] = { loading: true, entry: this.runState[key]?.entry ?? null };

    let path = endpoint.path;
    for (const [name, value] of Object.entries(opts.pathParams)) {
      path = path.replace(`{${name}}`, encodeURIComponent(value));
    }

    const query = new URLSearchParams(
      Object.entries(opts.queryParams).filter(([, v]) => v !== ''),
    ).toString();
    const url = path + (query ? `?${query}` : '');

    const headers: Record<string, string> = { ...opts.headers };
    if (opts.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    // Only tag requests as echo-worker-targeted when echo mode is
    // actually on - real requests to a real backend must never carry
    // this, or every "what did I actually send" inspection would be lying.
    if (settingsState.mode === 'echo') {
      headers[ECHO_TAG_HEADER] = '1';
    }

    const startedAt = performance.now();
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      request: { url, method: endpoint.method.toUpperCase(), headers, body: opts.body },
    };

    try {
      const res = await fetch(url, {
        method: endpoint.method.toUpperCase(),
        headers,
        body: opts.body,
      });
      const bodyText = await res.text();
      const timeMs = Math.round(performance.now() - startedAt);
      const resHeaders: Record<string, string> = {};
      res.headers.forEach((v, k) => (resHeaders[k] = v));

      entry.response = {
        status: res.status,
        statusText: res.statusText,
        headers: resHeaders,
        body: bodyText,
        timeMs,
      };
    } catch (err) {
      entry.error = err instanceof Error ? err.message : 'Request failed';
    }

    this.historyByKey[key] = addHistoryEntry(key, entry); // reactive write - this is what actually fixes the "history doesn't update" bug
    this.runState[key] = { loading: false, entry };
    return entry;
  }
}

export const appState = new AppState();
