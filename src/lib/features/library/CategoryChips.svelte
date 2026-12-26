<script lang="ts">
	import { toggled } from '#lib/features/toggled.ts';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { EXERCISE_CATEGORIES, type ExerciseCategory } from '#lib/model/exercise.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import { categoryInk, categoryPanel } from './categoryColour';

	let { selected = $bindable() }: { selected: ExerciseCategory[] } = $props();
</script>

<div role="group" aria-label="Category" class="flex flex-wrap gap-2">
	{#each EXERCISE_CATEGORIES as category (category)}
		{@const isSelected = selected.includes(category)}
		<Chip
			selected={isSelected}
			selectedClass={categoryPanel(category)}
			onclick={() => (selected = toggled(selected, category))}
		>
			<span class={['size-3 rounded-xs bg-current', !isSelected && categoryInk(category)]}></span>
			{categoryLabel(category)}
		</Chip>
	{/each}
</div>
