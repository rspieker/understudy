<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import StatusBadge from '../atom/StatusBadge.svelte';

  let { endpoint, variant = 'docked' }: { endpoint: Endpoint; variant?: 'docked' | 'panel' } = $props();

  let pathParams = $state<Record<string, string>>({});
  let queryParams = $state<Record<string, string>>({});
  let headers = $state<Record<string, string>>({});
  let body = $state('');
  let tab = $state<'preview' | 'raw' | 'spec'>('preview');

  const pathParamDefs = $derived(endpoint.parametersByLocation.path);
  const queryParamDefs = $derived(endpoint.parametersByLocation.query);
  const headerParamDefs = $derived(endpoint.parametersByLocation.header);
  const primaryRequestBody = $derived(endpoint.requestContent[0] ?? null);
  const hasBody = $derived(endpoint.requestContent.length > 0);

  $effect(() => {
    if (hasBody && !body) {
      const example = primaryRequestBody?.example;
      if (example) body = JSON.stringify(example, null, 2);
    }
  });

  $effect(() => {
    appState.ensureHistoryLoaded(endpoint.key);
  });

  const run = $derived(appState.runState[endpoint.key]);
  const history = $derived(appState.historyByKey[endpoint.key] ?? []);
  const lastEntry = $derived(run?.entry ?? history[0] ?? null);

  async function execute() {
    await appState.runRequest(endpoint, {
      pathParams: { ...pathParams },
      queryParams: { ...queryParams },
      headers: { ...headers },
      body: hasBody ? body : undefined,
    });
  }

  function prettyBody(text: string): string {
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text;
    }
  }
</script>

<aside class:panel={variant === 'panel'}>
  {#if variant !== 'panel'}
    <div class="head">
      <span class="pin" aria-hidden="true">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2l2 6 6 2-6 6-2 6-2-6-6-2 6-6z" />
        </svg>
      </span>
      Try it
    </div>
  {/if}

  {#each pathParamDefs as p (p.name)}
    <div class="field">
      <label for="pp-{p.name}">{p.name}</label>
      <input id="pp-{p.name}" bind:value={pathParams[p.name]} placeholder={p.schema?.type ?? 'string'} />
    </div>
  {/each}

  {#each queryParamDefs as p (p.name)}
    <div class="field">
      <label for="qp-{p.name}">{p.name}</label>
      <input id="qp-{p.name}" bind:value={queryParams[p.name]} placeholder={p.schema?.type ?? 'string'} />
    </div>
  {/each}

  {#each headerParamDefs as p (p.name)}
    <div class="field">
      <label for="hp-{p.name}">{p.name}</label>
      <input id="hp-{p.name}" bind:value={headers[p.name]} placeholder={p.schema?.type ?? 'string'} />
    </div>
  {/each}

  {#if hasBody}
    {#if primaryRequestBody}
      <p class="body-meta">{primaryRequestBody.mediaType}</p>
    {/if}
    <textarea bind:value={body} rows="4" class="body-input"></textarea>
  {/if}

  <button class="run-btn" onclick={execute} disabled={run?.loading}>
    {run?.loading ? 'Running…' : 'Run'}
  </button>

  {#if lastEntry}
    <div class="result">
      <div class="tabs">
        <button class:on={tab === 'preview'} onclick={() => (tab = 'preview')}>Preview</button>
        <button class:on={tab === 'raw'} onclick={() => (tab = 'raw')}>Raw</button>
        <button class:on={tab === 'spec'} onclick={() => (tab = 'spec')}>Spec</button>
        {#if lastEntry.response}
          <span class="meta">
            <StatusBadge status={lastEntry.response.status} />
            {lastEntry.response.timeMs}ms
          </span>
        {/if}
      </div>

      {#if lastEntry.error}
        <p class="error">{lastEntry.error}</p>
      {:else if tab === 'preview' && lastEntry.response}
        <pre>{prettyBody(lastEntry.response.body)}</pre>
      {:else if tab === 'raw' && lastEntry.response}
        <pre>{lastEntry.response.body}</pre>
      {:else if tab === 'spec'}
        <pre>{JSON.stringify(endpoint.responseList, null, 2)}</pre>
      {/if}
    </div>
  {/if}

  {#if variant !== 'panel' && history.length > 1}
    <div class="log">
      {#each history.slice(1, 6) as h (h.id)}
        <div class="log-row">
          {#if h.response}<StatusBadge status={h.response.status} />{:else}<span class="err-text">error</span>{/if}
          <span class="log-time">{new Date(h.timestamp).toLocaleTimeString()}</span>
        </div>
      {/each}
    </div>
  {/if}
</aside>

<style>
  aside {
    position: sticky;
    top: 0;
    align-self: flex-start;
    width: 220px;
    flex-shrink: 0;
    padding: 12px;
    background: var(--bg-surface);
    border-left: 0.5px solid var(--border);
    border-radius: 0 0 0 var(--radius);
    font-size: 12px;
  }

  aside.panel {
    position: static;
    top: auto;
    align-self: auto;
    width: 100%;
    height: 100%;
    padding: 16px;
    border-left: none;
    border-radius: 0;
    box-sizing: border-box;
    overflow-y: auto;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--accent);
    font-size: 11px;
    font-weight: 500;
    margin-bottom: 10px;
  }

  .field {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 0;
  }

  .field label {
    width: 64px;
    flex-shrink: 0;
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 11px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .field input {
    flex: 1;
    min-width: 0;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: 5px;
    color: var(--text-primary);
    padding: 4px 7px;
    font-size: 11px;
    font-family: var(--font-mono);
  }

  .body-input {
    width: 100%;
    margin-top: 6px;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: 5px;
    color: var(--text-primary);
    padding: 6px 8px;
    font-size: 11px;
    font-family: var(--font-mono);
    resize: vertical;
  }

  .body-meta {
    margin: 8px 0 0;
    color: var(--text-muted);
    font-size: 10px;
    font-family: var(--font-mono);
  }

  .run-btn {
    width: 100%;
    margin: 8px 0;
    background: var(--accent-bg);
    border: 0.5px solid var(--accent-border);
    color: var(--accent);
    border-radius: var(--radius);
    padding: 6px;
    font-size: 12px;
    font-weight: 500;
  }

  .run-btn:disabled {
    opacity: 0.6;
  }

  .result {
    border-top: 0.5px solid var(--border);
    padding-top: 8px;
  }

  .tabs {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }

  .tabs button {
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 11px;
    padding: 0;
  }

  .tabs button.on {
    color: var(--accent);
  }

  .meta {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text-muted);
    font-size: 10px;
  }

  pre {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-primary);
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 220px;
    overflow-y: auto;
  }

  .error {
    color: var(--status-error);
    font-size: 11px;
    margin: 0;
  }

  .log {
    border-top: 0.5px solid var(--border);
    margin-top: 8px;
    padding-top: 6px;
  }

  .log-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 2px 0;
  }

  .log-time {
    color: var(--text-muted);
    font-size: 10px;
  }

  .err-text {
    color: var(--status-error);
    font-size: 10px;
  }
</style>
