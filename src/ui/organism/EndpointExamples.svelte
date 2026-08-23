<script lang="ts">
  import type { Endpoint, MediaVariant, SchemaObject } from '../quark/openapi';
  import Struct from './Struct.svelte';

  let { endpoint }: { endpoint: Endpoint } = $props();

  interface ExampleOption {
    key: string;
    status: string;
    description: string;
    mediaType: string;
    source: 'example' | 'schema';
    payload: unknown;
  }

  function fromSchema(schema?: SchemaObject): unknown {
    if (!schema) return null;
    if (schema.example !== undefined) return schema.example;

    if (schema.$ref) {
      const refName = schema.$ref.split('/').at(-1) ?? 'ref';
      return { $ref: refName };
    }

    if (schema.type === 'object' || schema.properties) {
      return Object.fromEntries(
        Object.entries(schema.properties ?? {}).map(([key, value]) => [key, fromSchema(value)]),
      );
    }

    if (schema.type === 'array') {
      return [fromSchema(schema.items)];
    }

    switch (schema.type) {
      case 'integer':
      case 'number':
        return 0;
      case 'boolean':
        return true;
      case 'string':
        if (schema.format === 'date-time') return '2026-08-17T12:00:00Z';
        if (schema.format === 'date') return '2026-08-17';
        if (schema.format === 'uuid') return '00000000-0000-4000-8000-000000000000';
        return 'string';
      default:
        return null;
    }
  }

  function toExampleOption(status: string, description: string, media: MediaVariant): ExampleOption | null {
    if (media.example !== undefined) {
      return {
        key: `${status}:${media.mediaType}`,
        status,
        description,
        mediaType: media.mediaType,
        source: 'example',
        payload: media.example,
      };
    }

    if (media.schema) {
      return {
        key: `${status}:${media.mediaType}`,
        status,
        description,
        mediaType: media.mediaType,
        source: 'schema',
        payload: fromSchema(media.schema),
      };
    }

    return null;
  }

  const exampleOptions = $derived(
    endpoint.responseList.flatMap((response) =>
      response.content
        .map((media) => toExampleOption(response.status, response.description, media))
        .filter((option): option is ExampleOption => option !== null),
    ),
  );

  let selectedKey = $state<string | null>(null);

  $effect(() => {
    selectedKey = exampleOptions[0]?.key ?? null;
  });

  const selected = $derived(
    exampleOptions.find((option) => option.key === selectedKey) ?? exampleOptions[0] ?? null,
  );
</script>

<div class="examples">
  {#if exampleOptions.length === 0}
    <p class="empty">No example or schema-backed response payloads are available for this endpoint yet.</p>
  {:else}
    <div class="picker">
      {#each exampleOptions as option (option.key)}
        <button class:on={selected?.key === option.key} onclick={() => (selectedKey = option.key)}>
          <strong>{option.status}</strong>
          <span>{option.mediaType}</span>
        </button>
      {/each}
    </div>

    {#if selected}
      <div class="meta">
        <span class="status">{selected.status}</span>
        <span>{selected.mediaType}</span>
        <span>{selected.source === 'example' ? 'Spec example' : 'Generated from schema'}</span>
      </div>

      {#if selected.description}
        <p class="description">{selected.description}</p>
      {/if}

      <pre>{JSON.stringify(selected.payload, null, 2)}</pre>
      <Struct data={JSON.parse(JSON.stringify(selected.payload))} />
    {/if}
  {/if}
</div>

<style>
  .examples {
    padding: 16px;
    font-size: 12px;
  }

  .empty,
  .description {
    margin: 0;
    color: var(--text-muted);
  }

  .picker {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 8px;
    margin-bottom: 12px;
  }

  .picker button {
    display: grid;
    gap: 2px;
    text-align: left;
    background: var(--bg-surface);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-secondary);
    padding: 8px 10px;
  }

  .picker button strong {
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 12px;
  }

  .picker button span {
    font-size: 10px;
    font-family: var(--font-mono);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .picker button.on {
    border-color: var(--accent-border);
    background: var(--accent-bg);
    color: var(--accent);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
    color: var(--text-muted);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .status {
    color: var(--text-primary);
    font-family: var(--font-mono);
  }

  .description {
    margin-bottom: 12px;
  }

  pre {
    margin: 0;
    padding: 12px;
    background: var(--bg-surface);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-size: 11px;
    font-family: var(--font-mono);
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
