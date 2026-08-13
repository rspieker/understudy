<script lang="ts">
  import { appState } from '../quark/state.svelte';
  import MethodBadge from '../atom/MethodBadge.svelte';

  function jumpTo(key: string) {
    appState.activeKey = key;
    document.getElementById(`ep-${cssId(key)}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function cssId(key: string): string {
    return key.replace(/[^a-zA-Z0-9]/g, '-');
  }
</script>

<nav>
  {#each appState.groups as group (group.tag)}
    <div class="group-label">{group.tag}</div>
    {#each group.endpoints as ep (ep.key)}
      <button
        class="navitem"
        class:active={appState.activeKey === ep.key}
        onclick={() => jumpTo(ep.key)}
        title="{ep.method.toUpperCase()} {ep.path}"
      >
        <MethodBadge method={ep.method} />
        <span class="label">{ep.summary}</span>
      </button>
    {/each}
  {/each}
</nav>

<style>
  nav {
    position: sticky;
    top: 0;
    align-self: flex-start;
    width: 180px;
    flex-shrink: 0;
    max-height: 100vh;
    overflow-y: auto;
    padding: 1rem 0.5rem;
    border-right: 0.5px solid var(--border);
  }

  .group-label {
    color: var(--text-muted);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 10px 8px 4px;
  }

  .navitem {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    background: transparent;
    border: none;
    border-radius: var(--radius);
    padding: 5px 8px;
    text-align: left;
  }

  .navitem:hover {
    background: var(--bg-surface);
  }

  .navitem.active {
    background: var(--accent-bg);
  }

  .label {
    font-size: 12px;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .navitem.active .label {
    color: var(--accent);
  }
</style>
