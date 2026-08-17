<script lang="ts">
  import SvgBase from '../../gluom/SvgBase.svelte';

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

<SvgBase {size} {title} {decorative} class={className}>
  <path d="M4 5h16l-6 7v5l-4 2v-7L4 5z" />
</SvgBase>