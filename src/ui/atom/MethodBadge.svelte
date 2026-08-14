<script lang="ts">
  import type { HttpMethod } from '../quark/openapi';

  let { method }: { method: HttpMethod } = $props();
</script>

<span data-method={method}>{method.toUpperCase()}</span>

<style>
  :root {
    --method-badge-text: var(--color-text);
    --method-badge-color: var(--color-bg);
  }

  [data-method=get] {
    --method-badge-text: var(--method-get);
    --method-badge-color: var(--method-get-bg);
  }
  [data-method=post] {
    --method-badge-text: var(--method-post);
    --method-badge-color: var(--method-post-bg);
  }
  [data-method=put] {
    --method-badge-text: var(--method-put);
    --method-badge-color: var(--method-put-bg);
  }
  [data-method=patch] {
    --method-badge-text: var(--method-patch);
    --method-badge-color: var(--method-patch-bg);
  }
  [data-method=delete] {
    --method-badge-text: var(--method-delete);
    --method-badge-color: var(--method-delete-bg);
  }

  [data-method] {
    display: inline-block;
    padding: 0.2em 0.4em;
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 0.8em;
    font-weight: 500;
    text-transform: uppercase;
    
    color: var(--method-badge-text);
    background: var(--method-badge-color);
    border: 1px solid var(--method-badge-text);
  }

</style>
