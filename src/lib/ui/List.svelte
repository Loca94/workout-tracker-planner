<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLElement> & { ordered?: boolean };

	let { ordered = false, class: className, children, ...rest }: Props = $props();
</script>

<svelte:element this={ordered ? 'ol' : 'ul'} class={['list', className]} {...rest}>
	{@render children?.()}
</svelte:element>
