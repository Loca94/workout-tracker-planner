<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & { selected: boolean };

	let { selected, class: className, children, ...rest }: Props = $props();
</script>

<button
	type="button"
	aria-pressed={selected}
	class={['btn min-h-11 rounded-full', selected && 'btn-primary', className]}
	{...rest}
>
	{@render children?.()}
</button>
