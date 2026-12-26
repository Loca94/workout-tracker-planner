<script lang="ts">
	import ItemLine from '#lib/features/bell/ItemLine.svelte';
	import type { EnrichedItem } from '#lib/model/enrichWorkout.ts';

	type Props = { items: EnrichedItem[]; class: string };

	let { items, class: className }: Props = $props();
</script>

<ol aria-label="Round exercises" class={['space-y-1', className]}>
	{#each items as item, index (index)}
		<li><ItemLine {item} markClass="h-[2em] w-[1.7em]" /></li>
	{/each}
</ol>
