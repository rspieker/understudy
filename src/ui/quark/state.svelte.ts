import {
  parseSpec,
  groupByTag,
  HTTP_METHODS,
  type Endpoint,
  type EndpointGroup,
  type HttpMethod,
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

function stringifyUnknown(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
}

function endpointSearchRank(endpoint: Endpoint, query: string): number | null {
  if (!query) return 0;
  const q = query.toLowerCase();

  const endpointText = `${endpoint.method} ${endpoint.path} ${endpoint.summary} ${endpoint.tag}`.toLowerCase();
  const endpointMatch = endpointText.indexOf(q);
  if (endpointMatch >= 0) return endpointMatch;

  const documentationText = (endpoint.description ?? '').toLowerCase();
  const documentationMatch = documentationText.indexOf(q);
  if (documentationMatch >= 0) return 10_000 + documentationMatch;

  const requestText = [
    endpoint.parameters
      .map((parameter) => `${parameter.name} ${parameter.description ?? ''} ${parameter.schema?.type ?? ''}`)
      .join(' '),
    endpoint.requestContent
      .map((content) => `${content.mediaType} ${stringifyUnknown(content.example)} ${stringifyUnknown(content.schema)}`)
      .join(' '),
  ].join(' ').toLowerCase();
  const requestMatch = requestText.indexOf(q);
  if (requestMatch >= 0) return 20_000 + requestMatch;

  const responseText = endpoint.responseList
    .map((response) => `${response.status} ${response.description} ${response.content.map((content) => `${content.mediaType} ${stringifyUnknown(content.example)} ${stringifyUnknown(content.schema)}`).join(' ')}`)
    .join(' ')
    .toLowerCase();
  const responseMatch = responseText.indexOf(q);
  if (responseMatch >= 0) return 30_000 + responseMatch;

  return null;
}

class AppState {
  theme = $state<Theme>(getStoredTheme() ?? (systemPrefersDark() ? 'dark' : 'light'));

  specDoc = $state<OpenApiDocument | null>(null);
  specLabel = $state<string>('');
  specSource = $state<StoredSpec['source'] | null>(null);
  specError = $state<string | null>(null);

  activeKey = $state<string | null>(null);
  activeGroupTag = $state<string | null>(null);
  filterPanelOpen = $state(false);
  searchQuery = $state('');
  selectedMethods = $state<HttpMethod[]>([]);

  runState = $state<Record<string, { loading: boolean; entry: HistoryEntry | null }>>({});
  historyByKey = $state<Record<string, HistoryEntry[]>>({});

  endpoints = $derived<Endpoint[]>(this.specDoc ? parseSpec(this.specDoc) : []);
  groups = $derived<EndpointGroup[]>(groupByTag(this.endpoints));
  visibleGroups = $derived<EndpointGroup[]>(this.groups);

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
      this.activeKey = null;
      this.activeGroupTag = null;
      this.searchQuery = '';
      this.selectedMethods = [];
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
    this.activeGroupTag = null;
    this.searchQuery = '';
    this.selectedMethods = [];
  }

  setGroupFilter(tag: string | null) {
    this.activeGroupTag = tag;
  }

  toggleFilterPanel() {
    this.filterPanelOpen = !this.filterPanelOpen;
  }

  setSearchQuery(query: string) {
    this.searchQuery = query;
  }

  toggleMethodFilter(method: HttpMethod) {
    this.selectedMethods = this.selectedMethods.includes(method)
      ? this.selectedMethods.filter((value) => value !== method)
      : [...this.selectedMethods, method];
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedMethods = [];
  }

  get availableMethods(): HttpMethod[] {
    return HTTP_METHODS;
  }

  get hasActiveFilters(): boolean {
    return this.selectedMethods.length > 0 || this.searchQuery.trim().length > 0;
  }

  endpointMatchesFilters(endpoint: Endpoint): boolean {
    if (this.selectedMethods.length > 0 && !this.selectedMethods.includes(endpoint.method)) {
      return false;
    }

    return endpointSearchRank(endpoint, this.searchQuery.trim()) !== null;
  }

  getGroupMatchCount(tag: string): number {
    const group = this.groups.find((entry) => entry.tag === tag);
    if (!group) return 0;
    return group.endpoints.filter((endpoint) => this.endpointMatchesFilters(endpoint)).length;
  }

  getTotalMatchCount(): number {
    return this.endpoints.filter((endpoint) => this.endpointMatchesFilters(endpoint)).length;
  }

  toggleEndpoint(key: string) {
    this.activeKey = this.activeKey === key ? null : key;
  }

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

    this.historyByKey[key] = addHistoryEntry(key, entry);
    this.runState[key] = { loading: false, entry };
    return entry;
  }
}

export const appState = new AppState();
