<script lang="ts">
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { toggled } from '#lib/features/toggled.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { MUSCLE_GROUPS, type MuscleGroup } from '#lib/model/muscles.ts';
	import Chip from '#lib/ui/Chip.svelte';

	let { selected = $bindable() }: { selected: MuscleGroup[] } = $props();

	const levels = $derived(Object.fromEntries(selected.map((group) => [group, 1])));

	function toggle(group: MuscleGroup): void {
		selected = toggled(selected, group);
	}
</script>

<div class="flex flex-wrap items-center gap-6">
	<BodyFigure {levels} onpick={toggle} class="h-80 max-w-full text-kettlebell max-sm:mx-auto" />
	<div role="group" aria-label="Muscle group" class="flex max-w-md flex-1 basis-60 flex-wrap gap-2">
		{#each MUSCLE_GROUPS as group (group)}
			<Chip selected={selected.includes(group)} onclick={() => toggle(group)}>
				{muscleLabel(group)}
			</Chip>
		{/each}
	</div>
</div>
