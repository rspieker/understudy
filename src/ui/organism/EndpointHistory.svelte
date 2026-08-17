<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import StatusBadge from '../atom/StatusBadge.svelte';

  let { endpoint }: { endpoint: Endpoint } = $props();

  const history = $derived(appState.historyByKey[endpoint.key] ?? []);
</script>

<div class="history">
  {#if history.length === 0}
    <p class="empty">No requests yet.</p>
  {:else}
    {#each history as h (h.id)}
      <div class="entry">
        {#if h.response}
          <StatusBadge status={h.response.status} />
          <span class="time-ms">{h.response.timeMs}ms</span>
        {:else}
          <span class="err-text">{h.error ?? 'error'}</span>
        {/if}
        <span class="log-time">{new Date(h.timestamp).toLocaleString()}</span>
      </div>
    {/each}
  {/if}
</div>

<style>
  .history {
    padding: 16px;
    font-size: 12px;
  }

  .empty {
    color: var(--text-muted);
    margin: 0;
  }

  .entry {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 0.5px solid var(--border);
  }

  .time-ms {
    color: var(--text-muted);
    font-size: 10px;
  }

  .log-time {
    margin-left: auto;
    color: var(--text-muted);
    font-size: 10px;
  }

  .err-text {
    color: var(--status-error);
    font-size: 10px;
  }
</style>
