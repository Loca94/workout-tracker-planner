<script lang="ts">
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { MUSCLE_GROUPS, type MuscleGroup } from '#lib/model/muscles.ts';
	import type { MuscleRole } from './exerciseDraft';

	let { roles = $bindable() }: { roles: Record<MuscleGroup, MuscleRole> } = $props();

	const id = $props.id();

	const columns: { role: MuscleRole; label: string }[] = [
		{ role: 'none', label: 'None' },
		{ role: 'secondary', label: 'Secondary' },
		{ role: 'primary', label: 'Primary' }
	];
	const rowClass =
		'grid grid-cols-[1fr_repeat(3,3.75rem)] items-center min-[23rem]:grid-cols-[1fr_repeat(3,4.5rem)]';
</script>

<div>
	<div
		aria-hidden="true"
		class={[rowClass, 'text-center text-xs text-base-content/70 min-[23rem]:text-sm']}
	>
		<span></span>
		{#each columns as { role, label } (role)}<span>{label}</span>{/each}
	</div>
	{#each MUSCLE_GROUPS as group (group)}
		<div
			role="radiogroup"
			aria-labelledby="{id}-{group}"
			class={[rowClass, 'border-b border-base-content/10 last:border-b-0']}
		>
			<span id="{id}-{group}" class="font-medium">{muscleLabel(group)}</span>
			{#each columns as { role, label } (role)}
				<label class="grid h-12 cursor-pointer place-items-center">
					<input
						type="radio"
						name="{id}-{group}"
						value={role}
						bind:group={roles[group]}
						aria-label={label}
						class={[
							'radio',
							role === 'none' ? 'checked:text-base-content/50' : 'checked:text-kettlebell'
						]}
					/>
				</label>
			{/each}
		</div>
	{/each}
</div>
