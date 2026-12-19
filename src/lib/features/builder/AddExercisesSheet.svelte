<script lang="ts">
	import {
		matchesFilter,
		NO_FILTER,
		type ExerciseFilter
	} from '#lib/features/library/exerciseFilter.ts';
	import { toggled } from '#lib/features/toggled.ts';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { EXERCISE_CATEGORIES, type Exercise } from '#lib/model/exercise.ts';
	import { MUSCLE_GROUPS } from '#lib/model/muscles.ts';
	import Button from '#lib/ui/Button.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Input from '#lib/ui/Input.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	type Props = {
		exercises: Exercise[];
		rowCounts: Map<string, number>;
		onadd: (picked: Exercise[]) => void;
		onclose: () => void;
	};

	let { exercises, rowCounts, onadd, onclose }: Props = $props();

	let filter: ExerciseFilter = $state({ ...NO_FILTER });
	let pickedIds: string[] = $state([]);

	const shown = $derived(exercises.filter((exercise) => matchesFilter(exercise, filter)));
	const id = $props.id();

	function details(exercise: Exercise): string {
		const muscles = exercise.muscles.primary.map(muscleLabel).join(', ');
		return [categoryLabel(exercise.category), muscles].filter((part) => part !== '').join(' · ');
	}

	function add(): void {
		const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
		onadd(pickedIds.map((pickedId) => byId.get(pickedId)!));
		onclose();
	}
</script>

<Sheet bind:open={() => true, onclose} title="Add exercises">
	{#snippet header()}
		<Input
			type="search"
			bind:value={filter.query}
			placeholder="Search exercises"
			aria-label="Search exercises"
			class="w-full shrink-0"
		/>

		<div role="group" aria-label="Category" class="flex shrink-0 gap-2 overflow-x-auto p-1">
			{#each EXERCISE_CATEGORIES as category (category)}
				<Chip
					class="shrink-0"
					selected={filter.categories.includes(category)}
					onclick={() => (filter.categories = toggled(filter.categories, category))}
				>
					{categoryLabel(category)}
				</Chip>
			{/each}
		</div>

		<div role="group" aria-label="Muscle group" class="flex shrink-0 gap-2 overflow-x-auto p-1">
			{#each MUSCLE_GROUPS as group (group)}
				<Chip
					class="shrink-0"
					selected={filter.muscles.includes(group)}
					onclick={() => (filter.muscles = toggled(filter.muscles, group))}
				>
					{muscleLabel(group)}
				</Chip>
			{/each}
		</div>
	{/snippet}

	{#if shown.length === 0}
		<p class="text-base-content/70">No exercises match.</p>
	{:else}
		<List aria-label="Library">
			{#each shown as exercise (exercise.id)}
				<ListRow class="p-0">
					<label class="col-span-full flex min-h-14 cursor-pointer items-center gap-3 py-2">
						<input
							type="checkbox"
							class="checkbox"
							aria-label={exercise.name}
							aria-describedby="{id}-{exercise.id}"
							checked={pickedIds.includes(exercise.id)}
							onchange={() => (pickedIds = toggled(pickedIds, exercise.id))}
						/>
						<span id="{id}-{exercise.id}" class="flex flex-1 items-center gap-3">
							<span class="flex-1">
								<span class="block font-semibold">{exercise.name}</span>
								<span class="block text-sm text-base-content/70">{details(exercise)}</span>
							</span>
							{#if rowCounts.has(exercise.id)}
								<span class="badge">×{rowCounts.get(exercise.id)}</span>
							{/if}
						</span>
					</label>
				</ListRow>
			{/each}
		</List>
	{/if}

	{#snippet actions()}
		<Button variant="secondary" onclick={onclose}>Cancel</Button>
		<Button disabled={pickedIds.length === 0} onclick={add}>
			{pickedIds.length === 0 ? 'Add' : `Add ${pickedIds.length}`}
		</Button>
	{/snippet}
</Sheet>
