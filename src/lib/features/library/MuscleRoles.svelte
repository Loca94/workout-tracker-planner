<script lang="ts">
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { MUSCLE_GROUPS, type MuscleGroup } from '#lib/model/muscles.ts';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import type { MuscleRole } from './exerciseDraft';

	let { roles = $bindable() }: { roles: Record<MuscleGroup, MuscleRole> } = $props();

	const roleOptions: { value: MuscleRole; label: string }[] = [
		{ value: 'none', label: '—' },
		{ value: 'secondary', label: 'Secondary' },
		{ value: 'primary', label: 'Primary' }
	];
</script>

{#each MUSCLE_GROUPS as group (group)}
	<ToggleGroup label={muscleLabel(group)} options={roleOptions} bind:value={roles[group]} />
{/each}
