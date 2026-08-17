<script lang="ts" module></script>
<script lang="ts">
    let { value = $bindable(), children } = $props();

    let mixed = $derived(value === undefined || value === null);
</script>

<label data-checked={mixed ? 'mixed' : value}>
    <input type=checkbox bind:checked={value} indeterminate={mixed} />
    {@render children?.()}
</label>

<style>
    label {
        display: inline-flex;
        align-items: center;
        gap: 0.5em;
        position: relative;
        cursor: pointer;

        --thumb-inset: 0.15em;
        --toggle-height: 1em;
        --toggle-width: 2em;
        --thumb-size: calc(var(--toggle-height) - (3 * var(--thumb-inset)));

        input {
            position: absolute;
            inset: 0;
            margin: 0;
            opacity: 0;
            cursor: pointer;
        }

        &::before {
            content: '';
            display: block;
            flex: none;
            height: var(--toggle-height);
            width: var(--toggle-width);

            border: 1px solid var(--form-border);
            background: var(--form-bg);
            border-radius: 1em;
            transition: background 150ms ease, border-color 150ms ease;
        }

        &::after {
            content: '';
            position: absolute;
            top: 50%;
            left: calc((var(--toggle-width) / 2) - (var(--thumb-size) / 2));
            width: var(--thumb-size);
            height: var(--thumb-size);
            transform: translateY(-50%);

            background: var(--form-control-bg);
            border: 1px solid var(--form-border);
            border-radius: 50%;
            transition: left 150ms ease;
        }

        &:has(input:focus-visible)::before {
            outline: 2px solid var(--form-focus-ring);
            outline-offset: 2px;
        }

        &[data-checked='false']::after {
            left: var(--thumb-inset);
        }

        &[data-checked='true'] {
            &::before {
                background: var(--form-accent);
                border-color: var(--form-accent);
            }

            &::after {
                left: calc(var(--toggle-width) - var(--thumb-inset) - var(--thumb-size));
            }
        }
    }
</style>
