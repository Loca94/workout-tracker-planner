<script lang="ts">
	import { resolve } from '$app/paths';
	import { Play } from '@lucide/svelte';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';
	import WorkoutOutline from '#lib/features/timeline/WorkoutOutline.svelte';
	import { sessionDayLabel } from '#lib/format/dateLabel.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import { listWorkouts } from '#lib/storage/workoutRepo.ts';
	import { suggestedWorkouts } from './suggestedWorkouts';

	const library = new LiveQuery(async () => ({
		workouts: await listWorkouts(),
		exercises: await listExercises(),
		sessions: await listSessions()
	}));

	const gridClass = 'grid gap-4 md:grid-cols-2 xl:grid-cols-3';

	const suggestions = $derived(
		library.current && suggestedWorkouts(library.current.workouts, library.current.sessions)
	);
</script>

<section aria-labelledby="suggested-workouts" class="flex flex-col gap-3">
	<div class="flex items-baseline justify-between gap-4">
		<h2 id="suggested-workouts" class="text-lg font-bold">Start a workout</h2>
		<a href={resolve('/(app)/workouts')} class="link link-hover">All workouts</a>
	</div>

	{#if library.error}
		<p class="text-error-ink">The workouts couldn't be loaded.</p>
	{:else if library.current === undefined || suggestions === undefined}
		<!-- As tall as the cards, so that what is below doesn't jump when they arrive. -->
		<div aria-hidden="true" class={gridClass}>
			{#each { length: 3 }, index (index)}<div class="h-55 rounded-box bg-card"></div>{/each}
		</div>
	{:else if suggestions.length === 0}
		<p class="text-base-content/70">No workouts yet.</p>
	{:else}
		{@const exercises = library.current.exercises}
		<ul aria-label="Suggested workouts" class={gridClass}>
			{#each suggestions as { workout, lastSession } (workout.id)}
				<li>
					<a
						href={resolve('/workout/[id]', { id: workout.id })}
						aria-label="Play {workout.name}"
						class="flex h-full flex-col gap-4 rounded-box bg-card p-5 hover:bg-card-hover"
					>
						<span class="flex items-start justify-between gap-4">
							<span class="text-xl leading-snug font-bold">{workout.name}</span>
							<span
								class="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-content"
							>
								<Play aria-hidden="true" class="size-5 translate-x-px" fill="currentColor" />
							</span>
						</span>
						<div class="mt-auto">
							<WorkoutOutline {workout} {exercises} />
						</div>
						{#if lastSession}
							<span class="text-sm text-base-content/70">
								Last on {sessionDayLabel(new Date(lastSession.startedAt))}: {sessionResult(
									lastSession
								)}
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
