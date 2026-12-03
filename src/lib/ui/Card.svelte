<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	let { class: className, children, ...rest }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div class={['rounded bg-surface-raised p-4', className]} {...rest}>
	{@render children?.()}
</div>
