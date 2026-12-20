<script lang="ts">
	import { resolve } from '$app/paths';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';
	import { workoutSummary } from '#lib/features/library/workoutSummary.ts';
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

	const suggestions = $derived(
		library.current && suggestedWorkouts(library.current.workouts, library.current.sessions)
	);
</script>

<section aria-labelledby="suggested-workouts" class="flex flex-col gap-3">
	<div class="flex items-baseline justify-between gap-4">
		<h2 id="suggested-workouts" class="text-lg font-semibold">Start a workout</h2>
		<a href={resolve('/(app)/workouts')} class="link link-hover">All workouts</a>
	</div>

	{#if library.error}
		<p class="text-error">The workouts couldn't be loaded.</p>
	{:else if library.current === undefined || suggestions === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if suggestions.length === 0}
		<p class="text-base-content/70">No workouts yet.</p>
	{:else}
		{@const exercises = library.current.exercises}
		<ul aria-label="Suggested workouts" class="grid gap-3 md:grid-cols-3">
			{#each suggestions as { workout, lastSession } (workout.id)}
				<li>
					<a
						href={resolve('/workout/[id]', { id: workout.id })}
						aria-label="Play {workout.name}"
						class="block h-full rounded-box bg-card p-4 hover:bg-card-hover"
					>
						<p class="font-semibold">{workout.name}</p>
						<p class="text-sm text-base-content/70">{workoutSummary(workout, exercises)}</p>
						{#if lastSession}
							<p class="mt-2 text-sm">
								Last: {sessionDayLabel(new Date(lastSession.startedAt))} · {sessionResult(
									lastSession
								)}
							</p>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
