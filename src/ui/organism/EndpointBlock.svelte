<script lang="ts">
  import type { Endpoint } from '../quark/openapi';
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';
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
      <div class="body">
        {#if endpoint.description}
          <p class="description">{endpoint.description}</p>
        {/if}

        {#if endpoint.parameters.length}
          <table>
            <thead>
              <tr>
                <th>Param</th>
                <th>In</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {#each endpoint.parameters as p (p.name)}
                <tr>
                  <td>{p.name}{p.required ? ' *' : ''}</td>
                  <td>{p.in}</td>
                  <td>{p.schema?.type ?? 'string'}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        {/if}

        {#if endpoint.requestBody}
          <p class="section-label">Request body{endpoint.requestBody.required ? ' (required)' : ''}</p>
        {/if}
      </div>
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

  .body {
    padding: 0 0 14px 20px;
  }

  .description {
    color: var(--text-secondary);
    font-size: 13px;
    margin: 0 0 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }

  th {
    text-align: left;
    font-weight: 400;
    color: var(--text-muted);
    padding: 4px 8px 4px 0;
  }

  td {
    padding: 4px 8px 4px 0;
    border-top: 0.5px solid var(--border);
    font-family: var(--font-mono);
    color: var(--text-secondary);
  }

  .section-label {
    color: var(--text-muted);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin: 10px 0 0;
  }
</style>
