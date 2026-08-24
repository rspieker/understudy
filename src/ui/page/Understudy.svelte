<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import SpecLoader from '../organism/SpecLoader.svelte';
  import NavRail from '../organism/NavRail.svelte';
  import EndpointRow from '../organism/EndpointRow.svelte';
  import EndpointDetail from '../organism/EndpointDetail.svelte';
  import SettingsPanel from '../organism/SettingsPanel.svelte';
  import ThemeToggle from '../atom/ThemeToggle.svelte';
  import SettingsIcon from '../atom/icons/SettingsIcon.svelte';
  import Struct from '../organism/Struct.svelte';
  import Tree, { type TreeItem } from '../atom/Tree.svelte';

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

  type FsEntry = { name: string };

  let fs: TreeItem<FsEntry>[] = $state([
    { name: 'src', children: [
      { name: 'index.ts' },
      { name: 'ui', children: [
        { name: 'atom' },
        { name: 'organism' },
      ] },
    ] },
    { name: 'package.json' },
  ]);

  let map = $state(new Map());

  map.set('foo', 100);
  map.set('bar', 101);
  map.set('baz', 102);

  let set = $state(new Set());

  set.add('foo');
  set.add('bar');
  set.add('baz');

  let complex = $state({
  	id: 1,
  	[Symbol('secret')]: '**********',
  	map,
  	set,
    date: new Date(),
    error: new Error('woah'),
    fat_arrow: () => {},
    anon_func: function() {},
    name_func: function billy() {},
    async_fat_arrow: async () => {},
    async_anon_func: async function() {},
    async_name_func: async function billy() {},
  	user: {
  		name: 'Pjotr Pancake'
  	},
  	orders: [
  		{ id:'abc', number: '9000123', desc: 'Project One', geo: { lon: 4.1, lat: 51.2 } },
  		{ id:'def', number: '9000456', desc: 'Project Two', geo: { lon: 5.1, lat: 51.4 } },
  		{ id:'ghi', number: '9000789', desc: 'Project Three', geo: { lon: 4.7, lat: 51.5 } },
  		{ id:'jkl', number: '9000147', desc: 'Project Four', geo: { lon: 5.2, lat: 51.3 } },
  	],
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
    class:active={settingsOpen}
    onclick={() => (settingsOpen = !settingsOpen)}
    aria-label="Settings"
    aria-expanded={settingsOpen}
  >
    <SettingsIcon size={15} decorative />
  </button>
  <ThemeToggle />
</header>

<nav aria-label="Primary">
  {#if appState.specDoc}
    <NavRail />
  {/if}
</nav>

<main id="main-content">
  <Tree items={fs} label="Files">
    {#snippet summary(item)}
        📁 <strong>{item.name}</strong>
    {/snippet}
    {#snippet leaf(item)}
        📄 <em>{item.name}</em>
    {/snippet}
  </Tree>
  <Struct struct={complex} />
  {#if !appState.specDoc}
    <SpecLoader />
  {:else}
    <div class="group-stack">
      {#each appState.groups as group (group.id)}
        {@const matchCount = appState.getGroupMatchCount(group.tag)}
        <section class="group" class:dimmed={appState.hasActiveFilters && matchCount === 0} id={'group-' + group.id}>
          <header class="group-head">
            <h2>{group.tag}</h2>
            <span>{appState.hasActiveFilters ? `${matchCount}/${group.endpoints.length}` : group.endpoints.length}</span>
          </header>

          <div class="endpoint-grid">
            {#each group.endpoints as ep (ep.key)}
              <EndpointRow endpoint={ep} dimmed={appState.hasActiveFilters && !appState.endpointMatchesFilters(ep)} />
            {/each}
          </div>
        </section>
      {/each}
    </div>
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
    grid-template-columns: 220px minmax(0, 600px) minmax(var(--aside-w), 100%) var(--settings-w);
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

  .settings-btn.active {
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
    padding: 16px;
  }

  .group-stack {
    display: grid;
    gap: 16px;
  }

  .group {
  }

  .group.dimmed {
    opacity: 0.6;
  }

  .group-head {
    position: sticky;
    top: 0;
    z-index: 1;

    margin: 0;
    padding: 10px 12px;
    background: color-mix(in srgb, var(--bg-page) 90%, transparent);
    backdrop-filter: blur(5px);
  }

  .group-head h2 {
    margin: 0;
    font-size: 1.2em;
    font-family: var(--font-ui);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 500;
  }

  .group-head span {
    color: var(--text-muted);
    font-size: 11px;
    font-family: var(--font-mono);
  }

  .endpoint-grid {
    margin: 0 0 0.6em;
    /* display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px; */
  }

  @media (max-width: 1100px) {
    .endpoint-grid {
      /* grid-template-columns: 1fr; */
    }
  }

  footer {
    grid-area: footer;
    border-top: 0.5px solid var(--border);
  }
</style>
