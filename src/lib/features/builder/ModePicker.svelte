<script lang="ts">
	import { modeDescription } from '#lib/format/modeDescription.ts';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import type { WorkoutMode } from '#lib/model/workout.ts';

	let { mode = $bindable() }: { mode: WorkoutMode } = $props();

	const name = $props.id();

	type Block = 'work' | 'rest';

	// Each mode as its timeline would look: tall blocks are work, low ones rest.
	const diagrams: Record<WorkoutMode, Block[]> = {
		amrap: ['work'],
		emom: ['work', 'work', 'work', 'work'],
		intervals: ['work', 'rest', 'work', 'rest', 'work', 'rest']
	};
	const modes = Object.keys(diagrams) as WorkoutMode[];
</script>

<div role="radiogroup" aria-label="Mode" class="grid grid-cols-3 gap-2">
	{#each modes as option (option)}
		<label
			class="relative flex flex-col gap-1 rounded-box bg-card p-3 outline-base-content hover:bg-card-hover has-checked:bg-primary has-checked:text-primary-content has-focus-visible:outline-2 has-focus-visible:outline-offset-2 sm:p-4"
		>
			<input
				type="radio"
				{name}
				value={option}
				bind:group={mode}
				class="absolute inset-0 size-full cursor-pointer opacity-0"
			/>
			<span aria-hidden="true" class="mb-1 flex h-6 items-end gap-0.5">
				{#each diagrams[option] as block, index (index)}
					<span
						class={[
							'rounded-xs bg-current',
							block === 'work' ? 'h-full flex-2' : 'h-1/4 flex-1 opacity-40'
						]}
					></span>
				{/each}
			</span>
			<span class="font-bold">{modeLabel(option)}</span>
			<span class="text-xs leading-snug opacity-80 sm:text-sm">{modeDescription(option)}</span>
		</label>
	{/each}
</div>
