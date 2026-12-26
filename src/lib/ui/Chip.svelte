<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & { selected: boolean; selectedClass?: string };

	let {
		selected,
		selectedClass = 'bg-primary text-primary-content',
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<button
	type="button"
	aria-pressed={selected}
	class={['btn min-h-11 rounded-full btn-quiet px-3.5', selected && selectedClass, className]}
	{...rest}
>
	{@render children?.()}
</button>
