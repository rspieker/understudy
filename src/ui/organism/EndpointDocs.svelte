<script lang="ts">
  import type { Endpoint } from '../quark/openapi';

  let { endpoint, variant = 'panel' }: { endpoint: Endpoint; variant?: 'inline' | 'panel' } = $props();
</script>

<div class="docs" class:inline={variant === 'inline'}>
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

<style>
  .docs {
    padding: 16px;
    font-size: 13px;
  }

  .docs.inline {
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
