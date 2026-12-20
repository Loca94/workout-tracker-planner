<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toggled } from '#lib/features/toggled.ts';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { variationCountLabel } from '#lib/format/variationCountLabel.ts';
	import { EXERCISE_CATEGORIES, type Exercise } from '#lib/model/exercise.ts';
	import { MUSCLE_GROUPS } from '#lib/model/muscles.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Input from '#lib/ui/Input.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import { isFiltering, matchesFilter, NO_FILTER, type ExerciseFilter } from './exerciseFilter';
	import { filterFromParams, filterToParams } from './filterParams';

	const exercises = new LiveQuery(listExercises);

	// Read from the URL once, then only written back, so Back and reload restore the filters.
	let filter: ExerciseFilter = $state(filterFromParams(page.url.searchParams));

	const shown = $derived(exercises.current?.filter((exercise) => matchesFilter(exercise, filter)));

	$effect(() => {
		const params = filterToParams(filter).toString();
		if (params === page.url.searchParams.toString()) return;

		const url = params === '' ? page.url.pathname : `${page.url.pathname}?${params}`;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- same page, new query string
		void goto(url, { replace: true, shallow: true });
	});

	function details(exercise: Exercise): string {
		const muscles = exercise.muscles.primary.map(muscleLabel).join(', ');
		const parts = [
			categoryLabel(exercise.category),
			variationCountLabel(exercise.variations.length)
		];

		return [...parts, muscles].filter((part) => part !== '').join(' · ');
	}
</script>

<PageLayout title="Exercises">
	{#snippet actions()}
		<ButtonLink href={resolve('/(app)/library/exercises/new')}>New exercise</ButtonLink>
	{/snippet}

	<Input
		type="search"
		bind:value={filter.query}
		placeholder="Search exercises"
		aria-label="Search exercises"
		class="w-full max-w-xl"
	/>

	<div role="group" aria-label="Category" class="flex flex-wrap gap-2">
		{#each EXERCISE_CATEGORIES as category (category)}
			<Chip
				selected={filter.categories.includes(category)}
				onclick={() => (filter.categories = toggled(filter.categories, category))}
			>
				{categoryLabel(category)}
			</Chip>
		{/each}
	</div>

	<Disclosure
		label={filter.muscles.length === 0 ? 'Muscles' : `Muscles · ${filter.muscles.length}`}
	>
		<div role="group" aria-label="Muscle group" class="flex flex-wrap gap-2">
			{#each MUSCLE_GROUPS as group (group)}
				<Chip
					selected={filter.muscles.includes(group)}
					onclick={() => (filter.muscles = toggled(filter.muscles, group))}
				>
					{muscleLabel(group)}
				</Chip>
			{/each}
		</div>
	</Disclosure>

	<div class="flex min-h-14 items-center justify-between gap-4">
		<p class="text-base-content/70">{shown && exerciseCountLabel(shown.length)}</p>
		{#if isFiltering(filter)}
			<Button variant="secondary" size="compact" onclick={() => (filter = { ...NO_FILTER })}>
				Clear filters
			</Button>
		{/if}
	</div>

	{#if exercises.error}
		<p class="text-error">The exercises couldn't be loaded.</p>
	{:else if shown === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if shown.length === 0}
		<p class="text-base-content/70">No exercises match.</p>
	{:else}
		<List aria-label="Exercises" class="grid gap-x-6 md:grid-cols-2 xl:grid-cols-3">
			{#each shown as exercise (exercise.id)}
				<ListRow class="p-0">
					<a
						href={resolve('/(app)/library/exercises/[id]', { id: exercise.id })}
						class="col-span-full py-3"
					>
						<p class="font-semibold">{exercise.name}</p>
						<p class="text-sm text-base-content/70">{details(exercise)}</p>
					</a>
				</ListRow>
			{/each}
		</List>
	{/if}
</PageLayout>
