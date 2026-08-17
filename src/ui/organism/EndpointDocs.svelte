<script lang="ts">
  import type { Endpoint } from '../quark/openapi';

  let { endpoint, variant = 'panel' }: { endpoint: Endpoint; variant?: 'inline' | 'panel' } = $props();

  const parameterSections = $derived([
    { key: 'path', label: 'Path params', items: endpoint.parametersByLocation.path },
    { key: 'query', label: 'Query params', items: endpoint.parametersByLocation.query },
    { key: 'header', label: 'Headers', items: endpoint.parametersByLocation.header },
    { key: 'cookie', label: 'Cookies', items: endpoint.parametersByLocation.cookie },
  ].filter((section) => section.items.length > 0));
</script>

<div class="docs" class:inline={variant === 'inline'}>
  <section class="hero">
    <div>
      <p class="eyebrow">{endpoint.method.toUpperCase()} {endpoint.tag}</p>
      {#if endpoint.description}
        <p class="description">{endpoint.description}</p>
      {/if}
    </div>

    {#if endpoint.pathSegments.length}
      <div class="path-card">
        <p class="section-label">Path anatomy</p>
        <div class="segments">
          {#each endpoint.pathSegments as segment (segment.key)}
            <span class:param={segment.kind === 'parameter'}>{segment.value}</span>
          {/each}
        </div>
      </div>
    {/if}
  </section>

  <div class="grid">
    {#each parameterSections as section (section.key)}
      <section class="card">
        <p class="section-label">{section.label}</p>
        <table>
          <thead>
            <tr>
              <th>Param</th>
              <th>Type</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {#each section.items as p (p.name)}
              <tr>
                <td>{p.name}{p.required ? ' *' : ''}</td>
                <td>{p.schema?.type ?? 'string'}</td>
                <td>{p.description ?? '—'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </section>
    {/each}

    {#if endpoint.requestContent.length}
      <section class="card">
        <p class="section-label">Request body{endpoint.requestBody?.required ? ' (required)' : ''}</p>
        {#each endpoint.requestContent as bodyVariant (bodyVariant.mediaType)}
          <div class="body-variant">
            <p class="media-type">{bodyVariant.mediaType}</p>
            {#if bodyVariant.example !== undefined}
              <pre>{JSON.stringify(bodyVariant.example, null, 2)}</pre>
            {:else}
              <p class="muted">No example provided.</p>
            {/if}
          </div>
        {/each}
      </section>
    {/if}

    {#if endpoint.responseList.length}
      <section class="card span-2">
        <p class="section-label">Responses</p>
        <div class="responses">
          {#each endpoint.responseList as response (response.status)}
            <article class="response">
              <div class="response-head">
                <strong>{response.status}</strong>
                <span>{response.description || 'No description'}</span>
              </div>

              {#if response.content.length}
                {#each response.content as media (media.mediaType)}
                  <div class="response-body">
                    <p class="media-type">{media.mediaType}</p>
                    {#if media.example !== undefined}
                      <pre>{JSON.stringify(media.example, null, 2)}</pre>
                    {:else}
                      <p class="muted">No example provided.</p>
                    {/if}
                  </div>
                {/each}
              {/if}
            </article>
          {/each}
        </div>
      </section>
    {/if}
  </div>
</div>

<style>
  .docs {
    padding: 16px;
    font-size: 13px;
  }

  .docs.inline {
    padding: 0 0 14px 20px;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(220px, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }

  .eyebrow {
    margin: 0 0 8px;
    color: var(--text-muted);
    font-size: 11px;
    font-family: var(--font-mono);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .description {
    color: var(--text-secondary);
    font-size: 13px;
    margin: 0;
  }

  .path-card,
  .card,
  .response {
    background: var(--bg-surface);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
  }

  .path-card,
  .card {
    padding: 12px;
  }

  .segments {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .segments span {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-secondary);
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: 999px;
    padding: 4px 8px;
  }

  .segments span.param {
    color: var(--accent);
    border-color: var(--accent-border);
    background: var(--accent-bg);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .span-2 {
    grid-column: 1 / -1;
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
    margin: 0 0 10px;
  }

  .body-variant + .body-variant,
  .response-body + .response-body,
  .response + .response {
    margin-top: 12px;
  }

  .media-type {
    margin: 0 0 8px;
    color: var(--text-secondary);
    font-size: 11px;
    font-family: var(--font-mono);
  }

  .responses {
    display: grid;
    gap: 12px;
  }

  .response {
    padding: 12px;
  }

  .response-head {
    display: flex;
    gap: 10px;
    align-items: baseline;
    margin-bottom: 8px;
    color: var(--text-secondary);
  }

  .response-head strong {
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 12px;
  }

  .muted {
    margin: 0;
    color: var(--text-muted);
    font-size: 12px;
  }

  pre {
    margin: 0;
    padding: 10px;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: calc(var(--radius) - 2px);
    color: var(--text-primary);
    font-size: 11px;
    font-family: var(--font-mono);
    white-space: pre-wrap;
    word-break: break-word;
  }

  @media (max-width: 900px) {
    .hero,
    .grid {
      grid-template-columns: 1fr;
    }

    .span-2 {
      grid-column: auto;
    }
  }
</style>
