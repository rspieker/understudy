<script lang="ts">
  import type { HttpMethod } from '../quark/openapi';

  let { method }: { method: HttpMethod } = $props();
</script>

<span class="badge m-{method}">{method.toUpperCase()}</span>

<style>
  .badge {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
    padding: 2px 6px;
    border-radius: 4px;
    letter-spacing: 0.02em;
  }

  .m-get {
    color: var(--method-get);
    background: var(--method-get-bg);
  }
  .m-post {
    color: var(--method-post);
    background: var(--method-post-bg);
  }
  .m-put {
    color: var(--method-put);
    background: var(--method-put-bg);
  }
  .m-patch {
    color: var(--method-patch);
    background: var(--method-patch-bg);
  }
  .m-delete {
    color: var(--method-delete);
    background: var(--method-delete-bg);
  }
</style>
