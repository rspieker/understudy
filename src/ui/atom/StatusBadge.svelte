<script lang="ts">
  let { status }: { status: number } = $props();
  let ok = $derived(status >= 200 && status < 400);
</script>

<span class="badge" class:ok class:err={!ok}>{status}</span>

<style>
  .badge {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
    padding: 1px 6px;
    border-radius: 4px;
  }

  .ok {
    color: var(--status-success);
    background: var(--status-success-bg);
  }

  .err {
    color: var(--status-error);
    background: var(--status-error-bg);
  }
</style>
