<script lang="ts" module>
    import type { Snippet } from 'svelte';
    import Tree from './Tree.svelte';

    export type TreeItem<T> = T & {
      open?: boolean;
      children?: TreeItem<T>[];
    }

    export type Attr<T> = {
      items: TreeItem<T>[];
      summary: Snippet<[TreeItem<T>]>;
      leaf?: Snippet<[TreeItem<T>]>;
      label?: string;
      level?: number;
    }

    function treeitemsOf(root: HTMLElement) {
      return Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]'));
    }

    function ensureTabbable(root: HTMLElement) {
      const items = treeitemsOf(root);
      if (items.length === 0 || items.some((el) => el.tabIndex === 0)) return;
      items.forEach((el) => (el.tabIndex = -1));
      items[0].tabIndex = 0;
    }
</script>

<script lang="ts" generics="T">
    let { items, summary, leaf, label, level = 1 }: Attr<T> = $props();

    let rootEl: HTMLUListElement | undefined = $state();

    $effect(() => {
      if (level !== 1 || !rootEl) return;
      ensureTabbable(rootEl);
      const observer = new MutationObserver(() => rootEl && ensureTabbable(rootEl));
      observer.observe(rootEl, { childList: true, subtree: true });
      return () => observer.disconnect();
    });

    function handleItemClick(e: MouseEvent) {
      (e.currentTarget as HTMLElement).focus();
      e.stopPropagation();
    }

    function handleFocusIn(e: FocusEvent) {
      const li = (e.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]');
      if (!li || !rootEl?.contains(li)) return;
      for (const el of treeitemsOf(rootEl)) el.tabIndex = el === li ? 0 : -1;
    }

    function handleKeydown(e: KeyboardEvent) {
      const current = (e.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]');
      if (!current || !rootEl) return;

      const items = treeitemsOf(rootEl);
      const i = items.indexOf(current);
      const details = current.querySelector<HTMLDetailsElement>(':scope > details');
      const nodeSummary = current.querySelector<HTMLElement>(':scope > details > summary');
      const isOpen = details?.open ?? false;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          items[i + 1]?.focus();
          break;
        case 'ArrowUp':
          e.preventDefault();
          items[i - 1]?.focus();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (nodeSummary && !isOpen) {
            nodeSummary.click();
          } else if (isOpen && items[i + 1] && current.contains(items[i + 1])) {
            items[i + 1].focus();
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (isOpen) {
            nodeSummary?.click();
          } else {
            current.parentElement?.closest<HTMLElement>('[role="treeitem"]')?.focus();
          }
          break;
        case 'Home':
          e.preventDefault();
          items[0]?.focus();
          break;
        case 'End':
          e.preventDefault();
          items[items.length - 1]?.focus();
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          nodeSummary?.click();
          break;
      }
    }
</script>

<ul
    bind:this={rootEl}
    role={level === 1 ? 'tree' : 'group'}
    aria-label={level === 1 ? label : undefined}
    onkeydown={level === 1 ? handleKeydown : undefined}
    onfocusin={level === 1 ? handleFocusIn : undefined}
>
    {#each items as item}
        <li
            role="treeitem"
            tabindex="-1"
            aria-level={level}
            aria-expanded={item.children ? !!item.open : undefined}
            aria-selected="false"
            onclick={handleItemClick}
        >
            {#if item.children}
                <details bind:open={item.open}>
                    <summary tabindex="-1">{@render summary(item)}</summary>
                    {#if item.open}
                        <Tree items={item.children} {summary} {leaf} level={level + 1} />
                    {/if}
                </details>
            {:else}
                {@render (leaf ?? summary)(item)}
            {/if}
        </li>
    {/each}
</ul>

<style>
    :root {
        --tree-leaf-indent: 1em;
    }

    ul {
        list-style: none;
        padding: 0;

        li {
            padding: 0 0 0 var(--tree-leaf-indent);
        }
    }
</style>
