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
    title = 'Filter',
    decorative = true,
    class: className = '',
  }: Props = $props();
</script>

<SVGBase {size} {title} {decorative} class={className} path="M4 5h16l-6 7v5l-4 2v-7L4 5z" />
