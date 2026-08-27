<script lang="ts" module>
    import { getType } from "../quark/type";
    import { listen } from "../quark/event/common";
    import { createKeyHandler } from "../quark/event/keyboard";
    import {
        closest,
        root,
        perceivedPeer,
        type SummaryElement,
    } from "../quark/element";
    import Struct from "./Struct.svelte";

    type StructItemElement = SummaryElement | HTMLElement;

    const keyDownHandler = createKeyHandler<StructItemElement>(
        {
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
                    root(current)?.querySelectorAll<HTMLElement>(
                        "[role=treeitem]",
                    );

                all?.item(all.length - 1).focus();
            },
        },
        (target) =>
            (target as HTMLElement)?.matches?.("[role=treeitem]")
                ? (target as StructItemElement)
                : null,
    );

    function getKeysDeep(
        obj: object,
        ignore: Array<string> = ["constructor", "__proto__"],
    ): Array<symbol | string> {
        const keys = new Set<string | symbol>();
        let current: object | null = obj;

        while (current && current !== Object.prototype) {
            for (const key of Reflect.ownKeys(current)) {
                if (!ignore.includes(key)) keys.add(key);
            }
            current = Object.getPrototypeOf(current);
        }

        return [...keys];
    }

    function capitalize(input: string): string {
        return input.replaceAll(/(?:^|\b)(.)/g, (_, char: string) =>
            char.toLocaleUpperCase(),
        );
    }
</script>

<script lang="ts">
    import { untrack } from "svelte";

    let { struct, depth: nest = 0, index } = $props();
    let open = $state(untrack(() => nest <= 1 || index <= 0));
    let type = $derived(getType(struct));
    let depth = $derived(nest + 1);
    let element = $derived(type === "function" ? "pre" : "code");

    function interact(node: HTMLElement) {
        if (nest !== 0) return;

        const dispose = listen(node, "keydown", keyDownHandler);
        return { destroy: dispose };
    }
</script>

{#snippet leaf(dataType, text)}
    <svelte:element
        this={element}
        data-type={dataType}
        role="treeitem"
        tabindex="0"
        aria-level={depth}
        aria-selected="false">{text}</svelte:element
    >
{/snippet}

{#if type === "object" || type === "map"}
    {@const entries =
        type === "map"
            ? [...struct.entries()]
            : getKeysDeep(struct).map((key) => [key, struct[key]])}
    {@const summary = `${capitalize(type)}(${entries.length})`}

    {#if entries.length}
        <details
            data-type={type}
            role={nest === 0 ? "tree" : undefined}
            bind:open
            use:interact
        >
            <summary
                role="treeitem"
                aria-level={depth}
                aria-expanded={!!open}
                aria-selected="false">{summary}</summary
            >
            {#if open}
                <ul role="presentation">
                    {#each entries as [key, value], index}
                        <li role="presentation">
                            <code data-type="key-{typeof key}"
                                >{key.toString()}</code
                            >
                            <Struct struct={value} {depth} {index} />
                        </li>
                    {/each}
                </ul>
            {/if}
        </details>
    {:else}
        {@render leaf(type, summary)}
    {/if}
{:else if type === "array" || type === "set"}
    {@const entries = [...struct]}
    {@const summary = `${capitalize(type)}(${entries.length})`}

    {#if entries.length}
        <details
            data-type={type}
            role={nest === 0 ? "tree" : undefined}
            bind:open
            use:interact
        >
            <summary
                role="treeitem"
                aria-level={depth}
                aria-expanded={!!open}
                aria-selected="false">{summary}</summary
            >
            {#if open}
                <ol role="presentation">
                    {#each entries as value, index}
                        <li role="presentation">
                            <Struct struct={value} {depth} {index} />
                        </li>
                    {/each}
                </ol>
            {/if}
        </details>
    {:else}
        {@render leaf(type, summary)}
    {/if}
{:else}
    {@const value = ["null", "undefined"].includes(type)
        ? type
        : type === "date"
          ? struct.toISOString()
          : struct.toString()}

    {@render leaf(type, value)}
{/if}

<style>
    :root[data-theme] {
        --type-color-array: #00816e;
        --type-color-bigint: #2f814d;
        --type-color-boolean: #2f77ae;
        --type-color-date: #9d644c;
        --type-color-error: #db2b32;
        --type-color-function: #757546;
        --type-color-map: #007b99;
        --type-color-number: #607754;
        --type-color-object: #3b7a98;
        --type-color-set: #3b7a98;
        --type-color-string: #9d644c;
        --type-color-symbol: #975c93;
        --type-color-undefined: #76725f;
        --type-color-null: #76725f;
    }

    :root[data-theme="dark"] {
        --type-color-array: #4ec9b0;
        --type-color-bigint: #489862;
        --type-color-boolean: #569cd6;
        --type-color-date: #ce9178;
        --type-color-error: #f44747;
        --type-color-function: #dcdcaa;
        --type-color-map: #4ec9f0;
        --type-color-number: #b5cea8;
        --type-color-object: #9cdcfe;
        --type-color-set: #9cdcfe;
        --type-color-string: #ce9178;
        --type-color-symbol: #c586c0;
        --type-color-undefined: #75715e;
        --type-color-null: #75715e;
    }

    @layer punctuation, types;

    [data-type="object"],
    [data-type="map"],
    [data-type="set"] {
        --open: "\007B";
        --close: "\007D";
    }
    [data-type="array"] {
        --open: "\005B";
        --close: "\005D";
    }

    :focus {
        outline: none;
    }
    li:global(:has(> details > summary:focus)),
    li:has(> :focus),
    details[role="tree"]:global(:has(> summary:focus)) {
        position: relative;

        &::before {
            content: "";
            position: absolute;
            top: -3px;
            height: calc(1em + 9px);
            width: calc(100% + 9px);
            left: -3px;

            outline: auto;
            pointer-events: none;
        }
    }

    details[role="tree"] {
        display: inline-block;
    }

    details {
        font-family: var(--font-mono);
        display: inline;
        vertical-align: top;

        summary {
            font-size: calc(1em - 1px);
            display: inline;
            cursor: default;

            &::before {
                content: "\25B6";
                display: inline-block;
                margin-right: 0.3em;
                transition: transform 0.1s ease;
            }
            &::after {
                content: " " var(--open);
            }

            & + * > li {
                margin-left: 0.6em;
            }

            &:last-child::after {
                content: " " var(--open) "\2026" var(--close) ",";
            }
        }

        & > :last-child:not(summary)::after {
            content: var(--close) ",";
        }

        &[open] > summary::before {
            transform: rotate(90deg);
        }
    }

    ol,
    ul {
        display: inline-block;
        list-style-type: none;
        margin: 0;
        padding: 0;
    }

    code,
    pre {
        font-family: var(--font-mono);
        font-size: calc(1em - 1px);
    }
    pre {
        display: inline;
    }
    code {
        &[data-type="object"],
        &[data-type="array"] {
            opacity: 0.7;
        }
    }

    @layer punctuation {
        [data-type]:where(:not(details))::after {
            --append: ",";
            content: var(--append);
        }
        [data-type|="key"]::after {
            content: ":";
            opacity: 0.5;
        }

        code {
            &[data-type="object"],
            &[data-type="array"] {
                &::after {
                    content: " " var(--open) "\2205" var(--close) var(--append);
                }
            }
        }
    }

    @layer types {
        [data-type="string"] {
            --type-color: var(--type-color-string);

            &::before,
            &::after {
                content: '"' var(--append, "");
                opacity: 0.5;
            }
        }
        [data-type="number"] {
            --type-color: var(--type-color-number);
        }
        [data-type="boolean"] {
            --type-color: var(--type-color-boolean);
        }
        [data-type="null"] {
            --type-color: var(--type-color-null);
        }
        [data-type="undefined"] {
            --type-color: var(--type-color-undefined);
        }
        [data-type="object"] {
            --type-color: var(--type-color-object);
        }
        [data-type="array"] {
            --type-color: var(--type-color-array);
        }
        [data-type="map"] {
            --type-color: var(--type-color-map);
        }
        [data-type="set"] {
            --type-color: var(--type-color-set);
        }
        [data-type="function"] {
            --type-color: var(--type-color-function);
        }
        [data-type="symbol"] {
            --type-color: var(--type-color-symbol);
        }
        [data-type="bigint"] {
            --type-color: var(--type-color-bigint);
        }
        [data-type="date"] {
            --type-color: var(--type-color-date);
        }
        [data-type="error"] {
            --type-color: var(--type-color-error);
        }

        [data-type] {
            color: var(--type-color);
        }

        [data-type="key-string"] {
            color: var(--text-primary);
        }
        [data-type="key-symbol"] {
            opacity: 0.7;
        }
    }

    /* forced-colors users have explicitly asked for OS-guaranteed contrast;
       de-emphasis via opacity would silently undercut that, so drop it here.
       Unlayered, so it wins over the @layer punctuation/types rules above
       regardless of source order. */
    @media (forced-colors: active) {
        code {
            &[data-type="object"],
            &[data-type="array"] {
                opacity: 1;
            }
        }
        [data-type|="key"]::after {
            opacity: 1;
        }
        [data-type="string"] {
            &::before,
            &::after {
                opacity: 1;
            }
        }
        [data-type="key-symbol"] {
            opacity: 1;
        }
    }
</style>
