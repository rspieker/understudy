<script lang="ts" module>
    import type { Snippet } from "svelte";
    import { listen } from "../quark/event/common";
    import { createKeyHandler } from "../quark/event/keyboard";
    import Tree from "./Tree.svelte";

    export type TreeItem<T> = T & {
        open?: boolean;
        children?: TreeItem<T>[];
    };

    export type Attr<T> = {
        items: TreeItem<T>[];
        summary: Snippet<[TreeItem<T>]>;
        leaf?: Snippet<[TreeItem<T>]>;
        label?: string;
        level?: number;
    };

    type SummaryElement = HTMLElement & { readonly tagName: "SUMMARY" };
    type TreeItemElement = HTMLLIElement | SummaryElement;

    function closest(from: HTMLElement, selector: string): HTMLElement | null {
        return from.closest(selector);
    }

    function root(element: HTMLElement): HTMLElement | null {
        return closest(element, "[role=tree]");
    }

    function perceivedPeer(
        element: HTMLElement,
        selector: string,
        relative: number,
    ): HTMLElement | null {
        const items = Array.from(
            root(element)?.querySelectorAll<HTMLElement>(selector) || [],
        );
        const index = items.indexOf(element);

        return items[index + relative] ?? null;
    }

    const keyDownHandler = createKeyHandler<TreeItemElement>({
        ArrowLeft: (current) => {
            const { parentElement } = current;
            const details =
                parentElement instanceof HTMLDetailsElement
                    ? parentElement
                    : null;

            if (details?.open) {
                details.open = false;
                return;
            }

            const parent = (details || current).parentElement;

            parent &&
                closest(parent, "details")
                    ?.querySelector<HTMLElement>(":scope > summary")
                    ?.focus();
        },
        ArrowRight: (current) => {
            const { parentElement } = current;
            const details =
                parentElement instanceof HTMLDetailsElement
                    ? parentElement
                    : null;

            if (details && !details.open) {
                details.open = true;
            }
        },
        ArrowUp: (current) =>
            perceivedPeer(current, "[role=treeitem]", -1)?.focus(),
        ArrowDown: (current) =>
            perceivedPeer(current, "[role=treeitem]", +1)?.focus(),
        Home: (current) =>
            root(current)
                ?.querySelector<HTMLElement>("[role=treeitem]")
                ?.focus(),
        End: (current) => {
            const all =
                root(current)?.querySelectorAll<HTMLElement>("[role=treeitem]");

            all?.item(all.length - 1).focus();
        },
    }, (target) => (target as HTMLElement)?.matches?.("[role=treeitem]") ? target as TreeItemElement : null);
</script>

<script lang="ts" generics="T">
    let { items, summary, leaf, label, level = 1 }: Attr<T> = $props();
    let attr = $derived(
        level === 1 ? { role: "tree", "aria-label": label } : { role: "group" },
    );

    function interact(element: HTMLElement) {
        if (level !== 1) return;

        const dispose = listen(element, "keydown", keyDownHandler);
        return { destroy: dispose };
    }
</script>

<ul {...attr} use:interact>
    {#each items as item}
        {#if item.children}
            <li role="presentation">
                <details bind:open={item.open}>
                    <summary
                        role="treeitem"
                        aria-level={level}
                        aria-expanded={!!item.open}
                        aria-selected="false"
                    >
                        {@render summary(item)}
                    </summary>
                    {#if item.open}
                        <Tree
                            items={item.children}
                            {summary}
                            {leaf}
                            level={level + 1}
                        />
                    {/if}
                </details>
            </li>
        {:else}
            <li
                role="treeitem"
                tabindex="0"
                aria-level={level}
                aria-selected="false"
            >
                {@render (leaf ?? summary)(item)}
            </li>
        {/if}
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

        li:focus,
        li > details > summary:focus {
            outline: 2px solid #fff7;
        }
    }
</style>
