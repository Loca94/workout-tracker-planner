<script lang="ts">
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { balanceLevels } from '#lib/features/body/muscleLevels.ts';
	import { focusLabel } from '#lib/format/focusLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { muscleBalance } from '#lib/model/muscleBalance.ts';
	import type { DraftRow } from './rowDraft';

	type Props = { rows: DraftRow[]; exercises: Exercise[] };

	let { rows, exercises }: Props = $props();

	const balance = $derived(muscleBalance(rows, exercises));
	const untrained = $derived(balance.untrained.map(muscleLabel).join(', ').toLowerCase());
</script>

<section
	aria-label="Muscle balance"
	class="flex items-center gap-6 px-5 pb-10 max-lg:order-4 lg:min-h-0 lg:flex-1 lg:p-0"
>
	<BodyFigure
		levels={balanceLevels(balance.trained)}
		class="h-56 text-kettlebell lg:h-full lg:max-h-112 lg:min-h-48"
	/>
	<div class="min-w-0 flex-1 space-y-2">
		<h2 class="text-2xl type-name">{focusLabel(balance.focus) || 'Muscles'}</h2>
		<p class="text-sm">The stronger the colour, the more this workout trains it.</p>
		{#if balance.untrained.length > 0}
			<p class="text-sm">Not trained: {untrained}</p>
		{/if}
	</div>
</section>
