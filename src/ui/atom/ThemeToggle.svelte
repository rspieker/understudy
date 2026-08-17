<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import MoonIcon from './icons/MoonIcon.svelte';
  import SunIcon from './icons/SunIcon.svelte';
</script>

<button
  onclick={() => appState.toggleTheme()}
  aria-label="Toggle theme"
  title="Toggle light/dark theme"
>
  {#if appState.theme === 'dark'}
    <MoonIcon size={15} decorative />
  {:else}
    <SunIcon size={15} decorative />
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
