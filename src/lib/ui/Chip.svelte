<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & { selected: boolean };

	let { selected, class: className, children, ...rest }: Props = $props();
</script>

<button
	type="button"
	aria-pressed={selected}
	class={[
		'min-h-11 rounded-full px-4 text-sm font-medium select-none',
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
		selected ? 'bg-accent text-surface' : 'bg-surface-raised text-ink',
		className
	]}
	{...rest}
>
	{@render children?.()}
</button>
