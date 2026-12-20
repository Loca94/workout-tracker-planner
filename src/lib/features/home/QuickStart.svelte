<script lang="ts">
	import { resolve } from '$app/paths';
	import { workoutSummary } from '#lib/features/library/workoutSummary.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listWorkouts } from '#lib/storage/workoutRepo.ts';

	const SHOWN = 3;

	const library = new LiveQuery(async () => ({
		workouts: await listWorkouts(),
		exercises: await listExercises()
	}));
</script>

<section aria-labelledby="quick-start" class="flex flex-col gap-3">
	<div class="flex items-baseline justify-between gap-4">
		<h2 id="quick-start" class="text-lg font-semibold">Start a workout</h2>
		<a href={resolve('/(app)/workouts')} class="link link-hover">All workouts</a>
	</div>

	{#if library.error}
		<p class="text-error">The workouts couldn't be loaded.</p>
	{:else if library.current === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if library.current.workouts.length === 0}
		<p class="text-base-content/70">No workouts yet.</p>
	{:else}
		{@const exercises = library.current.exercises}
		<ul class="grid gap-3 md:grid-cols-3">
			{#each library.current.workouts.slice(0, SHOWN) as workout (workout.id)}
				<li>
					<a
						href={resolve('/workout/[id]', { id: workout.id })}
						aria-label="Play {workout.name}"
						class="block h-full rounded-box bg-base-200 p-4 hover:bg-base-300"
					>
						<p class="font-semibold">{workout.name}</p>
						<p class="text-sm text-base-content/70">{workoutSummary(workout, exercises)}</p>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
