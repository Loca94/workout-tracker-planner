<script lang="ts">
	import { focusLabel } from '#lib/format/focusLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { muscleBalance } from '#lib/model/muscleBalance.ts';
	import type { DraftRow } from './rowDraft';

	type Props = { rows: DraftRow[]; exercises: Exercise[] };

	let { rows, exercises }: Props = $props();

	const balance = $derived(muscleBalance(rows, exercises));
	const summary = $derived(focusLabel(balance.focus));
	const untrained = $derived(balance.untrained.map(muscleLabel).join(', ').toLowerCase());

	// A full bar means every exercise has the group as a primary muscle.
	function width(score: number): string {
		return `${(score / rows.length) * 100}%`;
	}
</script>

<section aria-label="Muscle balance" class="space-y-2">
	<h2 class="text-lg font-semibold">Muscle balance</h2>
	{#if summary}
		<p class="font-semibold">{summary}</p>
	{/if}
	<ul class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
		{#each balance.trained as { group, primary, secondary } (group)}
			<li>
				{muscleLabel(group)}
				<div aria-hidden="true" class="flex h-2 overflow-hidden rounded-full bg-base-300">
					<div class="bg-base-content/70" style:width={width(primary)}></div>
					<div class="bg-base-content/30" style:width={width(secondary)}></div>
				</div>
			</li>
		{/each}
	</ul>
	<div class="text-sm text-base-content/70">
		<p>Solid: primary muscle. Faded: secondary.</p>
		{#if balance.untrained.length > 0}
			<p>Not trained: {untrained}</p>
		{/if}
	</div>
</section>
