<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Plus } from '@lucide/svelte';
	import Bell from '#lib/features/bell/Bell.svelte';
	import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Input from '#lib/ui/Input.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import CategoryChips from './CategoryChips.svelte';
	import { isFiltering, matchesFilter, NO_FILTER, type ExerciseFilter } from './exerciseFilter';
	import ExerciseSummary from './ExerciseSummary.svelte';
	import { filterFromParams, filterToParams } from './filterParams';
	import MusclePicker from './MusclePicker.svelte';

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
</script>

<PageLayout title="Exercises">
	{#snippet actions()}
		<ButtonLink href={resolve('/(app)/library/exercises/new')} aria-label="New exercise">
			<Plus aria-hidden="true" class="-ml-1" /> New
		</ButtonLink>
	{/snippet}

	<div class="space-y-3">
		<Input
			type="search"
			bind:value={filter.query}
			placeholder="Search exercises"
			aria-label="Search exercises"
			class="w-full max-w-xl"
		/>
		<CategoryChips bind:selected={filter.categories} />
		<Disclosure label="Muscles" count={filter.muscles.length}>
			<MusclePicker bind:selected={filter.muscles} />
		</Disclosure>
	</div>

	<div class="-mb-4 flex min-h-14 items-center justify-between gap-4">
		<p class="text-base-content/70">{shown && exerciseCountLabel(shown.length)}</p>
		{#if isFiltering(filter)}
			<Button variant="ghost" size="compact" onclick={() => (filter = { ...NO_FILTER })}>
				Clear filters
			</Button>
		{/if}
	</div>

	{#if exercises.error}
		<p class="text-error-ink">The exercises couldn't be loaded.</p>
	{:else if shown === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if shown.length === 0}
		<p class="text-base-content/70">No exercises match.</p>
	{:else}
		<List aria-label="Exercises" class="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">
			{#each shown as exercise (exercise.id)}
				<ListRow class="p-0 not-last:after:inset-x-0">
					<a
						href={resolve('/(app)/library/exercises/[id]', { id: exercise.id })}
						class="col-span-full flex items-center gap-4 py-3"
					>
						<ExerciseSummary {exercise} />
						{#if exercise.defaultLoadKg !== undefined}
							<Bell kg={exercise.defaultLoadKg} class="h-11 shrink-0" />
						{/if}
					</a>
				</ListRow>
			{/each}
		</List>
	{/if}
</PageLayout>
