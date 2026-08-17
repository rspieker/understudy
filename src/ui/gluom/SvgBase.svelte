<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    size?: number | string;
    viewBox?: string;
    title?: string;
    decorative?: boolean;
    strokeWidth?: number | string;
    stroke?: string;
    fill?: string;
    path?: string;
    children?: Snippet;
    class?: string;
  };

  let {
    size = 15,
    viewBox = '0 0 24 24',
    title,
    decorative = true,
    strokeWidth = 2,
    stroke = 'currentColor',
    fill = 'none',
    path,
    children,
    class: className = '',
  }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  {viewBox}
  {strokeWidth}
  {stroke}
  {fill}
  class={className}
  role={decorative ? undefined : 'img'}
  aria-hidden={decorative ? 'true' : undefined}
  aria-label={!decorative && title ? title : undefined}
  focusable="false"
  stroke-linecap="round"
  stroke-linejoin="round"
>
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