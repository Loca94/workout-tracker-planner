<script lang="ts">
	import type { HTMLLiAttributes } from 'svelte/elements';

	let { class: className, children, ...rest }: HTMLLiAttributes = $props();
</script>

<!-- A row with a single child gives it "col-span-full", or it only takes its own width. -->
<li class={['list-row', className]} {...rest}>
	{@render children?.()}
</li>
