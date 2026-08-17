<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';

  let { endpoint }: { endpoint: Endpoint } = $props();

  const active = $derived(appState.activeKey === endpoint.key);

  function cssId(key: string): string {
    return key.replace(/[^a-zA-Z0-9]/g, '-');
  }
</script>

<button
  class="row"
  class:active
  id="ep-{cssId(endpoint.key)}"
  onclick={() => appState.toggleEndpoint(endpoint.key)}
>
  <MethodBadge method={endpoint.method} />
  <span class="path">{endpoint.path}</span>
  <span class="summary">{endpoint.summary}</span>
</button>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    background: transparent;
    border: none;
    border-bottom: 0.5px solid var(--border);
    padding: 8px 16px;
    text-align: left;
    color: var(--text-secondary);
  }

  .row:hover {
    background: var(--bg-surface);
  }

  .row.active {
    background: var(--accent-bg);
  }

  .path {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--text-primary);
  }

  .row.active .path {
    color: var(--accent);
  }

  .summary {
    color: var(--text-muted);
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
