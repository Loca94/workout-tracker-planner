<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	type Props = {
		label: string;
		/** How many things are set inside; shown unless it is 0. */
		count?: number;
		children: Snippet;
	};

	let { label, count = 0, children }: Props = $props();
</script>

<details class="group">
	<summary class="btn min-h-11 rounded-full btn-quiet px-3.5">
		{label}
		{#if count > 0}<span class="badge badge-sm badge-primary">{count}</span>{/if}
		<ChevronDown aria-hidden="true" class="size-4 transition-transform group-open:rotate-180" />
	</summary>
	<div class="pt-4">{@render children()}</div>
</details>
