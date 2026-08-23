// Everything localStorage-backed. History is keyed per-endpoint (not one
// global flat list) - matches the "iterate on one endpoint, then move on"
// workflow, and keeps individual writes small.

import { prefers } from "./prefers";

const HISTORY_PREFIX = 'apistudio:history:';
const MAX_ENTRIES_PER_ENDPOINT = 20;
const SPEC_KEY = 'apistudio:spec';
const THEME_KEY = 'apistudio:theme';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  request: {
    url: string;
    method: string;
    headers: Record<string, string>;
    body?: string;
  };
  response?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: string;
    timeMs: number;
  };
  error?: string;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getHistory(endpointKey: string): HistoryEntry[] {
  return safeParse<HistoryEntry[]>(localStorage.getItem(HISTORY_PREFIX + endpointKey), []);
}

export function addHistoryEntry(endpointKey: string, entry: HistoryEntry): HistoryEntry[] {
  const existing = getHistory(endpointKey);
  const updated = [entry, ...existing].slice(0, MAX_ENTRIES_PER_ENDPOINT);
  try {
    localStorage.setItem(HISTORY_PREFIX + endpointKey, JSON.stringify(updated));
  } catch {
    // Quota exceeded or storage disabled - fail silently, keep working in-memory.
  }
  return updated;
}

export function clearHistory(endpointKey: string): void {
  localStorage.removeItem(HISTORY_PREFIX + endpointKey);
}

export interface StoredSpec {
  source: 'url' | 'file' | 'paste' | 'demo';
  label: string;
  text: string;
}

export function saveSpec(spec: StoredSpec): void {
  try {
    localStorage.setItem(SPEC_KEY, JSON.stringify(spec));
  } catch {
    // ignore
  }
}

export function loadStoredSpec(): StoredSpec | null {
  return safeParse<StoredSpec | null>(localStorage.getItem(SPEC_KEY), null);
}

export function clearStoredSpec(): void {
  localStorage.removeItem(SPEC_KEY);
}

export type Theme = 'light' | 'dark' | 'system';

export function getStoredTheme(): Theme | null {
  const raw = localStorage.getItem(THEME_KEY);

  if (raw === null || raw === 'system') return prefers('prefers-color-scheme', 'dark') ? 'dark' : 'light';

  return raw as Theme;
}

export function setStoredTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme);
}

export type WorkerMode = 'off' | 'echo' | 'mock-localStorage' | 'mock-indexeddb';
const WORKER_MODE_KEY = 'apistudio:sw-mode';
const RECORD_HISTORY_KEY = 'apistudio:sw-record-history';

const VALID_MODES: WorkerMode[] = ['off', 'echo', 'mock-localStorage', 'mock-indexeddb'];

export function getStoredWorkerMode(): WorkerMode {
  const raw = localStorage.getItem(WORKER_MODE_KEY);
  return (VALID_MODES as string[]).includes(raw ?? '') ? (raw as WorkerMode) : 'off';
}

export function setStoredWorkerMode(mode: WorkerMode): void {
  localStorage.setItem(WORKER_MODE_KEY, mode);
}

export function getStoredRecordHistory(): boolean {
  return localStorage.getItem(RECORD_HISTORY_KEY) !== 'false'; // default true
}

export function setStoredRecordHistory(record: boolean): void {
  localStorage.setItem(RECORD_HISTORY_KEY, String(record));
}
