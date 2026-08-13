<script lang="ts">
  import { appState } from '../quark/state.svelte';

  let { compact = false, onLoaded }: { compact?: boolean; onLoaded?: () => void } = $props();

  let mode = $state<'url' | 'file' | 'paste'>('url');
  let urlValue = $state('/openapi.json');
  let pasteValue = $state('');
  let fileInput: HTMLInputElement | undefined = $state();

  async function handleUrlSubmit(e: Event) {
    e.preventDefault();
    if (await appState.loadFromUrl(urlValue)) onLoaded?.();
  }

  function handlePasteSubmit(e: Event) {
    e.preventDefault();
    if (appState.loadFromText(pasteValue)) onLoaded?.();
  }

  async function handleFileChange() {
    const file = fileInput?.files?.[0];
    if (file && (await appState.loadFromFile(file))) onLoaded?.();
  }

  function handleDemo() {
    appState.loadDemo();
    onLoaded?.();
  }
</script>

<div class="loader" class:compact>
  {#if !compact}<h1>Load an OpenAPI spec</h1>{/if}

  <div class="tabs">
    <button class:on={mode === 'url'} onclick={() => (mode = 'url')}>URL</button>
    <button class:on={mode === 'file'} onclick={() => (mode = 'file')}>File</button>
    <button class:on={mode === 'paste'} onclick={() => (mode = 'paste')}>Paste</button>
  </div>

  {#if mode === 'url'}
    <form onsubmit={handleUrlSubmit}>
      <input type="text" bind:value={urlValue} placeholder="/openapi.json" />
      <button type="submit">Load</button>
    </form>
  {:else if mode === 'file'}
    <input type="file" accept=".json,application/json" bind:this={fileInput} onchange={handleFileChange} />
  {:else}
    <form onsubmit={handlePasteSubmit}>
      <textarea bind:value={pasteValue} placeholder="Paste OpenAPI JSON here" rows={compact ? 4 : 8}></textarea>
      <button type="submit">Load</button>
    </form>
  {/if}

  {#if appState.specError}
    <p class="error">{appState.specError}</p>
  {/if}

  <button class="demo" onclick={handleDemo}>Or try the demo spec</button>
</div>

<style>
  .loader {
    max-width: 480px;
    margin: 4rem auto;
    padding: 1.5rem;
    background: var(--bg-surface);
    border: 0.5px solid var(--border);
    border-radius: 12px;
  }

  .loader.compact {
    max-width: none;
    margin: 0;
    padding: 0;
    background: transparent;
    border: none;
  }

  h1 {
    font-size: 16px;
    font-weight: 500;
    margin: 0 0 1rem;
  }

  .tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 1rem;
  }

  .tabs button {
    background: transparent;
    border: 0.5px solid var(--border);
    color: var(--text-secondary);
    border-radius: var(--radius);
    padding: 5px 12px;
    font-size: 12px;
  }

  .tabs button.on {
    color: var(--accent);
    border-color: var(--accent-border);
    background: var(--accent-bg);
  }

  form {
    display: flex;
    gap: 8px;
  }

  input[type='text'],
  textarea {
    flex: 1;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    padding: 7px 10px;
    font-size: 13px;
    font-family: var(--font-mono);
  }

  textarea {
    resize: vertical;
  }

  form button[type='submit'] {
    background: var(--accent-bg);
    border: 0.5px solid var(--accent-border);
    color: var(--accent);
    border-radius: var(--radius);
    padding: 0 14px;
    font-size: 13px;
    align-self: flex-start;
  }

  .error {
    color: var(--status-error);
    font-size: 12px;
    margin-top: 0.75rem;
  }

  .demo {
    display: block;
    margin-top: 1.25rem;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 12px;
    text-decoration: underline;
    padding: 0;
  }
</style>
