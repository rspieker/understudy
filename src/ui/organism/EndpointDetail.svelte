<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';
  import EndpointDocs from './EndpointDocs.svelte';
  import EndpointExamples from './EndpointExamples.svelte';
  import RunPanel from './RunPanel.svelte';
  import EndpointHistory from './EndpointHistory.svelte';

  let { endpoint }: { endpoint: Endpoint | null } = $props();

  let activeTab = $state<'docs' | 'examples' | 'interact' | 'history'>('examples');

  $effect(() => {
    if (endpoint) appState.ensureHistoryLoaded(endpoint.key);
  });
</script>

<div class="detail">
  {#if endpoint}
    <div class="head">
      <MethodBadge method={endpoint.method} />
      <span class="path">{endpoint.path}</span>
    </div>

    <div class="tabs">
      <button class:on={activeTab === 'docs'} onclick={() => (activeTab = 'docs')}>Documentation</button>
      <button class:on={activeTab === 'examples'} onclick={() => (activeTab = 'examples')}>Examples</button>
      <button class:on={activeTab === 'interact'} onclick={() => (activeTab = 'interact')}>Interact</button>
      <button class:on={activeTab === 'history'} onclick={() => (activeTab = 'history')}>History</button>
    </div>

    {#key endpoint.key}
      <div class="content">
        {#if activeTab === 'docs'}
          <EndpointDocs {endpoint} />
        {:else if activeTab === 'examples'}
          <EndpointExamples {endpoint} />
        {:else if activeTab === 'interact'}
          <RunPanel {endpoint} variant="panel" />
        {:else}
          <EndpointHistory {endpoint} />
        {/if}
      </div>
    {/key}
  {:else}
    <p class="empty">Select an endpoint to see its documentation, try it, or view history.</p>
  {/if}
</div>

<style>
  .detail {
    grid-area: aside;
    height: 100%;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px 0;
  }

  .path {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tabs {
    display: flex;
    gap: 14px;
    padding: 10px 16px;
    border-bottom: 0.5px solid var(--border);
    flex-shrink: 0;
  }

  .tabs button {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--text-muted);
    font-size: 12px;
    padding: 0 0 6px;
  }

  .tabs button.on {
    color: var(--accent);
    border-bottom-color: var(--accent);
  }

  .content {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  .empty {
    padding: 16px;
    color: var(--text-muted);
    font-size: 12px;
  }
</style>
