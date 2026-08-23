<script lang="ts">
  import SVGBase from '../../gluom/SVGBase.svelte';

  type Props = {
    size?: number | string;
    title?: string;
    decorative?: boolean;
    class?: string;
  };

  let {
    size = 15,
    title = 'Moon',
    decorative = true,
    class: className = '',
  }: Props = $props();
</script>

<SVGBase
  {size}
  {title}
  {decorative}
  class={className}
  path="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
/>
