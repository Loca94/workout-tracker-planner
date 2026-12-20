<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLDivElement> & { actions?: Snippet };

	let { class: className, children, actions, ...rest }: Props = $props();
</script>

<div class={['card bg-card', className]} {...rest}>
	<div class="card-body p-4 text-base">
		{@render children?.()}
		{#if actions}
			<div class="card-actions">{@render actions()}</div>
		{/if}
	</div>
</div>
