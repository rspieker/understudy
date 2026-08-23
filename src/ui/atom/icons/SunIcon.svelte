<script lang="ts">
  import SVGBase from '../../gluom/SVGBase.svelte';

  type Props = {
    size?: number | string;
    title?: string;
    decorative?: boolean;
    class?: string;
  };

  let { size = 15, title = 'Sun', decorative = true, class: className = '' }: Props = $props();
</script>

<SVGBase {size} {title} {decorative} class={className}>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
</SVGBase>
