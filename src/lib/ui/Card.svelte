<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLDivElement> & { actions?: Snippet };

	let { class: className, children, actions, ...rest }: Props = $props();
</script>

<div class={['card bg-card', className]} {...rest}>
	<div class="card-body gap-4 p-5 text-base">
		{@render children?.()}
		{#if actions}
			<div class="card-actions items-center gap-1">{@render actions()}</div>
		{/if}
	</div>
</div>
