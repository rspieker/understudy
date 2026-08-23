<script lang="ts" module>
    import type { Snippet } from "svelte";
    import type { SVGAttributes } from "svelte/elements";

    export type Attr = SVGAttributes<SVGSVGElement> & {
        size?: string | number;
        title?: string;
        decorative?: boolean;
        strokeWidth?: number | string;
        path?: string;
        children?: Snippet;
    };
</script>

<script lang="ts">
    let {
        size = 15,
        viewBox = "0 0 24 24",
        title,
        decorative = true,
        strokeWidth = 2,
        stroke = "currentColor",
        fill = "none",
        path,
        children,
        class: className = "",
        ...rest
    }: Attr = $props();

    let isDecorative = $derived(decorative||!title);
    let attr: SVGAttributes<SVGSVGElement> = $derived({
        // defaults (that use passed in values)
        "stroke-width": strokeWidth,
        role: isDecorative ? undefined : "img",
        "aria-hidden": isDecorative ? "true" : undefined,
        "aria-label": title && !isDecorative ? title : undefined,
        focusable: "false",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",

        // configured (given or default) and derived values
        viewBox,
        width: size,
        height: size,
        stroke,
        fill,
        class: className,

        // the rest
        ...rest,
    });
</script>

<svg {...attr}>
    {#if !decorative && title}
        <title>{title}</title>
    {/if}

    {#if path}
        <path d={path} />
    {:else}
        {@render children?.()}
    {/if}
</svg>

<style>
    svg {
        display: inline-block;
        vertical-align: middle;
        flex: none;
    }
</style>
