<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';

  let { endpoint, dimmed = false }: { endpoint: Endpoint; dimmed?: boolean } = $props();

  const active = $derived(appState.activeKey === endpoint.key);

  function cssId(key: string): string {
    return key.replace(/[^a-zA-Z0-9]/g, '-');
  }
</script>

<button
  type="button"
  class="card"
  class:active
  class:dimmed
  id="ep-{cssId(endpoint.key)}"
  onclick={() => appState.toggleEndpoint(endpoint.key)}
>
  <div class="topline">
    <MethodBadge method={endpoint.method} />
    <span class="path">{endpoint.path}</span>
  </div>
  <p class="summary">{endpoint.summary}</p>
  <div class="meta">
    <span>{endpoint.parameters.length} params</span>
    <span>{endpoint.responseList.length} responses</span>
  </div>
</button>

<style>
  .card {
    display: grid;
    gap: 8px;
    width: 100%;
    background: var(--bg-surface);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
    text-align: left;
    color: var(--text-secondary);
    font: inherit;
    cursor: pointer;

    margin: 0.3em 0
  }

  .card:hover {
    border-color: var(--border-strong);
  }

  .card.active {
    border-color: var(--accent-border);
    background: var(--accent-bg);
  }

  .card.dimmed:not(.active) {
    opacity: 0.45;
  }

  .topline {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .path {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card.active .path {
    color: var(--accent);
  }

  .summary {
    margin: 0;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.35;
    min-height: 2.7em;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .meta {
    display: flex;
    gap: 10px;
    color: var(--text-muted);
    font-size: 10px;
    font-family: var(--font-mono);
  }

  .card.active .meta,
  .card.active .summary {
    color: var(--accent);
    opacity: 0.9;
  }

  .summary,
  .path,
  .meta {
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
