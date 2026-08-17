<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import { groupId } from '../quark/openapi';
  import FilterIcon from '../atom/icons/FilterIcon.svelte';

  function jumpToGroup(tag: string | null) {
    appState.setGroupFilter(tag);

    if (!tag) {
      document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    document.getElementById(`group-${groupId(tag)}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  const endpointCount = $derived(appState.endpoints.length);
  const filteredEndpointCount = $derived(appState.getTotalMatchCount());
  const hasActiveFilters = $derived(
    appState.hasActiveFilters,
  );

  function onSearchInput(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    appState.setSearchQuery(target.value);
  }
</script>

<div class="root">
  <div class="spec-root">
    <p class="label">{appState.specLabel || 'Spec'}</p>
  </div>

  <button
    class="filter-toggle"
    class:active={appState.filterPanelOpen}
    onclick={() => appState.toggleFilterPanel()}
    title="Toggle filters"
  >
    <span class="filter-label">
      <FilterIcon size={13} decorative />
      <span>Filters</span>
    </span>
    <span class="pill">{hasActiveFilters ? 'on' : 'off'}</span>
  </button>

  {#if appState.filterPanelOpen}
    <section class="filters" aria-label="Endpoint filters">
      <div class="methods" role="group" aria-label="Request methods">
        {#each appState.availableMethods as method (method)}
          <button
            class="method"
            class:active={appState.selectedMethods.includes(method)}
            onclick={() => appState.toggleMethodFilter(method)}
          >
            {method.toUpperCase()}
          </button>
        {/each}
      </div>

      <input
        type="search"
        class="search"
        placeholder="Search endpoint, docs, request, response"
        value={appState.searchQuery}
        oninput={onSearchInput}
      />

      {#if hasActiveFilters}
        <button class="clear" onclick={() => appState.clearFilters()}>
          Clear filters
        </button>
      {/if}
    </section>
  {/if}

  <button
    type="button"
    class="folder"
    class:active={appState.activeGroupTag === null}
    onclick={() => jumpToGroup(null)}
    title="Show all groups"
  >
    <span class="folder-name">All</span>
    <span class="count">{filteredEndpointCount}/{endpointCount}</span>
  </button>

  {#each appState.groups as group (group.id)}
    {@const matchCount = appState.getGroupMatchCount(group.tag)}
    <button
      type="button"
      class="folder"
      class:active={appState.activeGroupTag === group.tag}
      class:dimmed={hasActiveFilters && matchCount === 0}
      onclick={() => jumpToGroup(group.tag)}
      title={'Jump to ' + group.tag}
    >
      <span class="folder-name">{group.tag}</span>
      <span class="count">{hasActiveFilters ? matchCount : group.endpoints.length}</span>
    </button>
  {/each}
</div>

<style>
  .root {
    display: grid;
    gap: 6px;
  }

  .spec-root {
    border-bottom: 0.5px solid var(--border);
    margin: 0 4px 4px;
    padding: 0 0 6px;
  }

  .label {
    margin: 0;
    color: var(--text-muted);
    font-size: 11px;
    text-transform: none;
    letter-spacing: 0.02em;
    padding: 0 8px;
    font-family: var(--font-mono);
  }

  .filter-toggle,
  .clear,
  .method {
    cursor: pointer;
  }

  .filter-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 0 4px;
    padding: 6px 8px;
    border-radius: 8px;
    border: 0.5px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-secondary);
    font-size: 11px;
    font-family: var(--font-mono);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .filter-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .filter-toggle.active {
    border-color: var(--accent-border);
    background: var(--accent-bg);
    color: var(--accent);
  }

  .pill {
    font-size: 10px;
    opacity: 0.8;
  }

  .filters {
    display: grid;
    gap: 8px;
    margin: 0 4px 6px;
    padding: 8px;
    border: 0.5px solid var(--border);
    border-radius: var(--radius);
    background: var(--bg-surface);
  }

  .methods {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .method {
    background: transparent;
    border: 0.5px solid var(--border);
    border-radius: 999px;
    padding: 3px 8px;
    color: var(--text-muted);
    font-size: 10px;
    font-family: var(--font-mono);
  }

  .method.active {
    border-color: var(--accent-border);
    background: var(--accent-bg);
    color: var(--accent);
  }

  .search {
    width: 100%;
    border: 0.5px solid var(--border);
    border-radius: 8px;
    padding: 7px 8px;
    background: var(--bg-page);
    color: var(--text-primary);
    font-size: 11px;
    font-family: var(--font-mono);
    box-sizing: border-box;
  }

  .search::placeholder {
    color: var(--text-muted);
  }

  .clear {
    justify-self: start;
    border: none;
    background: transparent;
    color: var(--accent);
    font-size: 11px;
    padding: 0;
  }

  .folder {
    position: relative;
    /* display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px; */
    width: 100%;
    /* background: var(--bg-surface); */
    /* border: 0.5px solid var(--border); */
    /* border-radius: var(--radius); */
    padding: 7px 8px;
    text-align: left;
    color: var(--text-secondary);
    cursor: pointer;
    border: none;
    background: transparent;
  }

  .folder:hover {
    border-color: var(--accent-bg);
  }

  .folder.active {
    border-color: var(--accent-border);
    background: var(--accent-bg);
  }

  .folder.dimmed:not(.active) {
    opacity: 0.45;
  }

  .folder-name {
    font-size: 12px;
    font-family: var(--font-mono);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .count {
    position: absolute;
    top: 0;
    right: 0;
    padding: 2px 4px;
    border-radius: 4px;
    background: var(--bg-surface-raised);
    border: 0.5px solid var(--accent-border);
    font-size: 10px;
    font-family: var(--font-mono);
    color: var(--text-muted);
  }

  .folder.active .folder-name,
  .folder.active .count {
    color: var(--accent);
  }
</style>
