<script lang="ts">
	import ItemLine from '#lib/features/bell/ItemLine.svelte';
	import type { PlanFocus, PlanRow } from './planRows';

	type Props = { rows: PlanRow[]; focus: PlanFocus };

	let { rows, focus }: Props = $props();

	const focusIndex = $derived(focus?.index ?? rows.length);

	function revealRow(row: HTMLElement): void {
		row.scrollIntoView({ block: 'nearest' });
	}
</script>

<ol class="space-y-1">
	{#each rows as row, index (row.firstSegmentIndex)}
		{@const focused = index === focusIndex}
		{@const running = focused && !focus?.upNext}
		<li
			{@attach focused && revealRow}
			aria-current={running ? 'step' : undefined}
			class={[
				'flex items-center gap-4 rounded-box px-4 py-2 text-lg transition-opacity',
				index < focusIndex && 'opacity-40',
				running && 'bg-base-100 font-semibold text-base-content'
			]}
		>
			<span class="text-xl type-number">{row.time}</span>
			<ItemLine item={row.item} markClass="h-9 w-7" class="flex-1" />
			{#if focused && focus?.upNext}<span class="font-semibold">Up next</span>{/if}
		</li>
	{/each}
</ol>
