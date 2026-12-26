<script lang="ts">
	import type { Snippet } from 'svelte';

	// "full" uses the whole window; "narrow" keeps forms and reading pages easy to follow.
	type Props = {
		width?: 'full' | 'narrow';
		title?: string;
		actions?: Snippet;
		children: Snippet;
	};

	let { width = 'full', title, actions, children }: Props = $props();
</script>

<main class={['flex w-full flex-col gap-6 p-4 md:p-8', width === 'narrow' && 'mx-auto max-w-2xl']}>
	{#if title}
		<div class="flex items-center justify-between gap-4">
			<!-- As big as leaves room for a button beside it, down to the narrowest phone. -->
			<h1 class="text-[min(8.4vw,3rem)] type-name">{title}</h1>
			{@render actions?.()}
		</div>
	{/if}

	{@render children()}
</main>
