<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import { settingsState } from '../quark/settings.svelte';
  import type { WorkerMode } from '../quark/storage';
  import SpecLoader from './SpecLoader.svelte';

  let { onClose, inline = false }: { onClose: () => void; inline?: boolean } = $props();

  let refreshing = $state(false);
  let showSpecPicker = $state(false);

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') onClose();
  }

  async function handleRefresh() {
    refreshing = true;
    await appState.refreshSpec();
    refreshing = false;
  }

  const modeOptions: { value: WorkerMode; label: string; implemented: boolean }[] = [
    { value: 'off', label: 'Off', implemented: true },
    { value: 'echo', label: 'Echo (reflects the request back)', implemented: true },
    { value: 'mock-localStorage', label: 'Mock, localStorage-backed', implemented: false },
    { value: 'mock-indexeddb', label: 'Mock, IndexedDB-backed', implemented: false },
  ];
</script>

<svelte:window onkeydown={handleKeydown} />

{#if !inline}
  <button class="backdrop" onclick={onClose} aria-label="Close settings"></button>
{/if}
<div class="panel" class:inline role={inline ? undefined : 'dialog'} aria-label="Settings">
  <div class="header">
    <span>Settings</span>
    <button class="close" onclick={onClose} aria-label="Close">×</button>
  </div>

  <fieldset>
    <legend>Spec</legend>
    {#if appState.specDoc}
      <div class="spec-row">
        <span class="spec-current" title={appState.specLabel}>{appState.specLabel}</span>
        {#if appState.specSource === 'url'}
          <button class="small-btn" onclick={handleRefresh} disabled={refreshing}>
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        {/if}
      </div>
      <button class="small-btn" onclick={() => (showSpecPicker = !showSpecPicker)}>
        {showSpecPicker ? 'Cancel' : 'Load a different spec'}
      </button>
      {#if showSpecPicker}
        <div class="spec-picker">
          <SpecLoader compact onLoaded={() => (showSpecPicker = false)} />
        </div>
      {/if}
    {:else}
      <p class="muted">No spec loaded.</p>
    {/if}
  </fieldset>

  {#if settingsState.workerAvailable === 'checking'}
    <p class="muted">Checking for service worker support…</p>
  {:else if settingsState.workerAvailable === false}
    <p class="muted">
      No service worker available on this deployment or browser. Requests always go to the real
      network.
    </p>
  {:else}
    <fieldset>
      <legend>Request interception</legend>
      {#each modeOptions as opt (opt.value)}
        <label class="option" class:disabled={!opt.implemented}>
          <input
            type="radio"
            name="worker-mode"
            value={opt.value}
            checked={settingsState.mode === opt.value}
            disabled={!opt.implemented}
            onchange={() => settingsState.setMode(opt.value)}
          />
          {opt.label}
          {#if !opt.implemented}<span class="soon">not built yet</span>{/if}
        </label>
      {/each}
    </fieldset>

    <label class="option" class:disabled={settingsState.mode === 'off'}>
      <input
        type="checkbox"
        checked={settingsState.recordHistory}
        disabled={settingsState.mode === 'off'}
        onchange={(e) => settingsState.setRecordHistory(e.currentTarget.checked)}
      />
      Record intercepted requests to history
    </label>
  {/if}
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.3);
    border: none;
    padding: 0;
    z-index: 10;
  }

  .panel {
    position: fixed;
    top: 56px;
    right: 16px;
    width: 320px;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: 12px;
    padding: 16px;
    z-index: 11;
  }

  .panel.inline {
    grid-area: settings;
    position: static;
    top: auto;
    right: auto;
    width: 100%;
    height: 100%;
    border-radius: 0;
    border-left: 0.5px solid var(--border);
    border-top: none;
    border-right: none;
    border-bottom: none;
    box-sizing: border-box;
    overflow-y: auto;
    z-index: auto;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 12px;
  }

  .close {
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 18px;
    line-height: 1;
    padding: 0;
  }

  .muted {
    color: var(--text-secondary);
    font-size: 12px;
    margin: 0;
  }

  fieldset {
    border: none;
    padding: 0;
    margin: 0 0 14px;
  }

  legend {
    color: var(--text-muted);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    padding: 0 0 6px;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--text-primary);
    padding: 4px 0;
  }

  .option.disabled {
    color: var(--text-muted);
  }

  .soon {
    color: var(--text-muted);
    font-size: 10px;
  }

  .spec-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .spec-current {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    font-family: var(--font-mono);
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .small-btn {
    background: transparent;
    border: 0.5px solid var(--border);
    color: var(--text-secondary);
    border-radius: var(--radius);
    padding: 3px 8px;
    font-size: 11px;
    flex-shrink: 0;
  }

  .small-btn:disabled {
    opacity: 0.6;
  }

  .spec-picker {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 0.5px solid var(--border);
  }
</style>
