<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';
  import EndpointDocs from './EndpointDocs.svelte';
  import RunPanel from './RunPanel.svelte';

  let { endpoint }: { endpoint: Endpoint } = $props();

  const active = $derived(appState.activeKey === endpoint.key);

  function cssId(key: string): string {
    return key.replace(/[^a-zA-Z0-9]/g, '-');
  }
</script>

<div class="row" id="ep-{cssId(endpoint.key)}">
  <div class="doc">
    <button class="head" class:active onclick={() => appState.toggleEndpoint(endpoint.key)}>
      <svg
        class="chev"
        class:open={active}
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
      <MethodBadge method={endpoint.method} />
      <span class="path">{endpoint.path}</span>
      <span class="summary">{endpoint.summary}</span>
    </button>

    {#if active}
      <EndpointDocs {endpoint} variant="inline" />
    {/if}
  </div>

  {#if active}
    <RunPanel {endpoint} />
  {/if}
</div>

<style>
  .row {
    display: flex;
    border-bottom: 0.5px solid var(--border);
  }

  .doc {
    flex: 1;
    min-width: 0;
    padding: 4px 16px;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    background: transparent;
    border: none;
    padding: 8px 0;
    text-align: left;
    color: var(--text-secondary);
  }

  .chev {
    color: var(--text-muted);
    flex-shrink: 0;
    transition: transform 0.15s;
  }

  .chev.open {
    transform: rotate(90deg);
    color: var(--accent);
  }

  .path {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--text-primary);
  }

  .summary {
    color: var(--text-muted);
    font-size: 12px;
  }

</style>
