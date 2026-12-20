<script lang="ts">
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import { roundDurationRows } from './roundDurationRows';

	type Props = { durationsMs: number[] };

	let { durationsMs }: Props = $props();
</script>

<List ordered class="w-full" aria-label="Round durations">
	{#each roundDurationRows(durationsMs) as row (row.round)}
		<ListRow class="px-0 py-2 text-lg">
			<span>Round {row.round}</span>
			<span class="text-right tabular-nums">
				{#if row.note}
					<span class="text-sm opacity-70">{row.note}</span>
				{/if}
				{row.time}
			</span>
		</ListRow>
	{/each}
</List>
