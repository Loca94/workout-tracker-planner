<script lang="ts">
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { variationCountLabel } from '#lib/format/variationCountLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { categoryInk } from './categoryColour';

	let { exercise }: { exercise: Exercise } = $props();
</script>

<span class="flex min-w-0 flex-1 items-center gap-4">
	<BodyFigure
		levels={muscleLevels(exercise.muscles)}
		class={['h-16 shrink-0', categoryInk(exercise.category)]}
	/>
	<span class="min-w-0">
		<span class="block text-lg leading-snug font-semibold">{exercise.name}</span>
		<!-- The colour of the figure says it to everyone else. -->
		<span class="sr-only">{categoryLabel(exercise.category)}</span>
		<span class="block text-sm">{exercise.muscles.primary.map(muscleLabel).join(', ')}</span>
		{#if exercise.variations.length > 1}
			<span class="block text-sm text-base-content/70">
				{variationCountLabel(exercise.variations.length)}
			</span>
		{/if}
	</span>
</span>
