<script lang="ts">
  import { appState } from '../quark/state.svelte';
</script>

<button
  onclick={() => appState.toggleTheme()}
  aria-label="Toggle theme"
  title="Toggle light/dark theme"
>
  {#if appState.theme === 'dark'}
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  {:else}
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  {/if}
</button>

<style>
  button {
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    padding: 6px 10px;
    font-size: 14px;
    color: var(--text-secondary);
  }

  button:hover {
    border-color: var(--border-strong);
  }
</style>
