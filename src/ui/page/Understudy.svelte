<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import SpecLoader from '../organism/SpecLoader.svelte';
  import NavRail from '../organism/NavRail.svelte';
  import EndpointRow from '../organism/EndpointRow.svelte';
  import EndpointDetail from '../organism/EndpointDetail.svelte';
  import SettingsPanel from '../organism/SettingsPanel.svelte';
  import ThemeToggle from '../atom/ThemeToggle.svelte';

  let settingsOpen = $state(false);

  const activeEndpoint = $derived(appState.endpoints.find((ep) => ep.key === appState.activeKey) ?? null);
  const asideOpen = $derived(activeEndpoint !== null);

  $effect(() => {
    document.documentElement.setAttribute('data-theme', appState.theme);
  });

  $effect(() => {
    document.body.style.setProperty('--aside-w', asideOpen ? '360px' : '0px');
  });

  $effect(() => {
    document.body.style.setProperty('--settings-w', settingsOpen ? '320px' : '0px');
  });
</script>

<header>
  <span class="title">Understudy</span>
  {#if appState.specDoc}
    <span class="spec-label">{appState.specLabel}</span>
  {/if}
  <div class="spacer"></div>
  <button
    class="settings-btn"
    class:on={settingsOpen}
    onclick={() => (settingsOpen = !settingsOpen)}
    aria-label="Settings"
    aria-expanded={settingsOpen}
  >
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="3" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  </button>
  <ThemeToggle />
</header>

<nav aria-label="Primary">
  {#if appState.specDoc}
    <NavRail />
  {/if}
</nav>

<main id="main-content">
  {#if !appState.specDoc}
    <SpecLoader />
  {:else}
    {#each appState.endpoints as ep (ep.key)}
      <EndpointRow endpoint={ep} />
    {/each}
  {/if}
</main>

<EndpointDetail endpoint={activeEndpoint} />

<footer></footer>

{#if settingsOpen}
  <SettingsPanel inline onClose={() => (settingsOpen = false)} />
{/if}

<style>
  :global(body) {
    --aside-w: 0px;
    --settings-w: 0px;

    display: grid;
    grid-template-columns: 220px minmax(0, 1fr) var(--aside-w) var(--settings-w);
    grid-template-rows: 48px auto 32px;
    grid-template-areas: 'header header header settings'
                         'navigation main aside settings'
                         'navigation footer footer settings';
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    transition: grid-template-columns 150ms ease;

    background: var(--bg-page);
    color: var(--text-primary);
    font-family: var(--font-ui);
  }

  header {
    grid-area: header;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0 16px;
    border-bottom: 0.5px solid var(--border);
    min-width: 0;
  }

  .title {
    font-weight: 500;
    font-size: 14px;
  }

  .spec-label {
    color: var(--text-secondary);
    font-size: 12px;
    font-family: var(--font-mono);
  }

  .spacer {
    flex: 1;
  }

  .settings-btn {
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    padding: 6px 10px;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
  }

  .settings-btn:hover {
    border-color: var(--border-strong);
  }

  .settings-btn.on {
    color: var(--accent);
    border-color: var(--accent-border);
    background: var(--accent-bg);
  }

  nav {
    grid-area: navigation;
    overflow-y: auto;
    padding: 1rem 0.5rem;
    border-right: 0.5px solid var(--border);
  }

  main {
    grid-area: main;
    overflow-y: auto;
    min-width: 0;
  }

  footer {
    grid-area: footer;
    border-top: 0.5px solid var(--border);
  }
</style>
