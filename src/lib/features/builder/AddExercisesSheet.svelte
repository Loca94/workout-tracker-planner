<script lang="ts">
	import {
		matchesFilter,
		NO_FILTER,
		type ExerciseFilter
	} from '#lib/features/library/exerciseFilter.ts';
	import CategoryChips from '#lib/features/library/CategoryChips.svelte';
	import ExerciseSummary from '#lib/features/library/ExerciseSummary.svelte';
	import MusclePicker from '#lib/features/library/MusclePicker.svelte';
	import { toggled } from '#lib/features/toggled.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import Button from '#lib/ui/Button.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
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
	{/snippet}

	<div class="flex flex-wrap items-start gap-2 pb-2">
		<CategoryChips bind:selected={filter.categories} />
		<Disclosure label="Muscles" count={filter.muscles.length}>
			<MusclePicker bind:selected={filter.muscles} />
		</Disclosure>
	</div>

	{#if shown.length === 0}
		<p class="text-base-content/70">No exercises match.</p>
	{:else}
		<List aria-label="Library">
			{#each shown as exercise (exercise.id)}
				<ListRow class="p-0">
					<label class="col-span-full flex cursor-pointer items-center gap-4 px-1 py-3">
						<input
							type="checkbox"
							class="checkbox checkbox-lg checked:checkbox-primary"
							aria-label={exercise.name}
							aria-describedby="{id}-{exercise.id}"
							checked={pickedIds.includes(exercise.id)}
							onchange={() => (pickedIds = toggled(pickedIds, exercise.id))}
						/>
						<span id="{id}-{exercise.id}" class="flex min-w-0 flex-1 items-center gap-3">
							<ExerciseSummary {exercise} />
							{#if rowCounts.has(exercise.id)}
								<span class="badge badge-lg font-bold">×{rowCounts.get(exercise.id)}</span>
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
