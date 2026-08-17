<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import SpecLoader from '../organism/SpecLoader.svelte';
  import NavRail from '../organism/NavRail.svelte';
  import EndpointBlock from '../organism/EndpointBlock.svelte';
  import ThemeToggle from '../atom/ThemeToggle.svelte';
  import SettingsPanel from '../organism/SettingsPanel.svelte';

  let settingsOpen = $state(false);
  let gridView = $state(true);

  $effect(() => {
    document.documentElement.setAttribute('data-theme', appState.theme);
  });
</script>

<div class="ui">

</div>
{#if gridView}
<header class=grid-view>
    <span>Understudy</span>
    {#if appState.specDoc}
        <h6>{appState.specLabel}</h6>
    {/if}
    <div class="spacer"></div>
    <button class="settings-btn" onclick={()=> (settingsOpen = true)} aria-label="Settings">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3" />
        <path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    </button>
    <ThemeToggle />
</header>
<nav aria-label="Primary"></nav>
<main id="main-content"></main>
<aside aria-label="Context"></aside>
<footer></footer>
<section class=settings></section>

<dialog id="modal-root"></dialog>

<section
  id="toast-region"
  aria-live="polite"
  aria-atomic="true"
  role="status"
></section>

<progress id="global-progress" hidden></progress>
{:else}
<div class="app">
  <header>
    <span class="title">Understudy</span>
    {#if appState.specDoc}
    <span class="spec-label">{appState.specLabel}</span>
    {/if}
    <div class="spacer"></div>
    <button class="settings-btn" onclick={()=> (settingsOpen = true)} aria-label="Settings">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3" />
        <path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    </button>
    <ThemeToggle />
  </header>

  {#if settingsOpen}
  <SettingsPanel onClose={()=> (settingsOpen = false)} />
    {/if}

    {#if !appState.specDoc}
    <SpecLoader />
    {:else}
    <div class="layout">
      <nav>
        <NavRail />
      </nav>

      <main>
        {#each appState.endpoints as ep (ep.key)}
        <EndpointBlock endpoint={ep} />
        {/each}
      </main>
    </div>
    {/if}
</div>
{/if}


<style>
  :global(body:has(.grid-view)) {
    display: grid;
    grid-template-columns: 200px auto 400px 0px;
    grid-template-rows: 40px auto 30px;
    grid-template-areas: 'header header header settings'
                         'navigation main aside settings'
                         'navigation footer footer settings';
    width: 100vw;
    height: 100vh;

    header, nav, main, aside, footer {
        font-size: 1em;
    }

    header {
        background: hsl(60, 100%, 50%, 0.5);
        grid-area: header;

        > * {
            display: inline-block;
        }
    }
    nav {
        background: hsl(120, 100%, 50%, 0.5);
        grid-area: navigation;
    }
    main {
        background: hsl(180, 100%, 50%, 0.5);
        grid-area: main;
    }
    aside {
        background: hsl(240, 100%, 50%, 0.5);
        grid-area: aside;
    }
    footer {
        background: hsl(300, 100%, 50%, 0.5);
        grid-area: footer;
    }

    dialog, section, progress {
        display: none;
    }
  }

  .app {
    min-height: 100vh;

    header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 10px 16px;
      border-bottom: 0.5px solid var(--border);
    }

    nav {
      position: sticky;
      top: 0;
      align-self: flex-start;
      width: 380px;
      flex-shrink: 0;
      max-height: 100vh;
      overflow-y: auto;
      padding: 1rem 0.5rem;
      border-right: 0.5px solid var(--border);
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

    .change {
      background: transparent;
      border: 0.5px solid var(--border);
      color: var(--text-secondary);
      border-radius: var(--radius);
      padding: 3px 8px;
      font-size: 11px;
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

    .spacer {
      flex: 1;
    }

    .layout {
      display: flex;
      align-items: flex-start;
    }

    main {
      flex: 1;
      min-width: 0;
    }
  }


  .ui {
    position: fixed;
    z-index: 9999;
    right: 0;
    bottom: 0;
    background-color: #eee;
    border-radius: 4px;
  }
</style>
