<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Workout } from '#lib/model/workout.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { deleteWorkout, duplicateWorkout, listWorkouts } from '#lib/storage/workoutRepo.ts';
	import Alert from '#lib/ui/Alert.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import { workoutSummary } from './workoutSummary';

	// The exercises are read too: the duration needs each hold's length and side.
	const library = new LiveQuery(async () => ({
		workouts: await listWorkouts(),
		exercises: await listExercises()
	}));

	let problems: string[] = $state([]);
	let deleting: Workout | undefined = $state();
	let confirmingDelete = $state(false);

	async function duplicate(workout: Workout): Promise<void> {
		const result = await duplicateWorkout(workout.id);
		problems = result.ok ? [] : result.problems;
	}

	function askToDelete(workout: Workout): void {
		deleting = workout;
		confirmingDelete = true;
	}

	async function confirmDelete(): Promise<void> {
		if (deleting) await deleteWorkout(deleting.id);
		confirmingDelete = false;
	}
</script>

<main class="mx-auto max-w-2xl space-y-4 p-4">
	<div class="flex items-center justify-between gap-4">
		<h1 class="text-2xl font-bold">Workouts</h1>
		<ButtonLink href={resolve('/(app)/builder/new')}>New workout</ButtonLink>
	</div>

	{#if problems.length > 0}
		<Alert>
			Couldn't duplicate: {problems.join(' ')}
		</Alert>
	{/if}

	{#if library.error}
		<p class="text-error">The workouts couldn't be loaded.</p>
	{:else if library.current === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if library.current.workouts.length === 0}
		<p class="text-base-content/70">No workouts yet.</p>
	{:else}
		{@const exercises = library.current.exercises}
		<ul aria-label="Workouts" class="space-y-3">
			{#each library.current.workouts as workout (workout.id)}
				<li>
					<Card>
						<div>
							<p class="font-semibold">{workout.name}</p>
							<p class="text-sm text-base-content/70">{workoutSummary(workout, exercises)}</p>
						</div>
						{#snippet actions()}
							<ButtonLink
								href={resolve('/workout/[id]', { id: workout.id })}
								aria-label="Play {workout.name}"
							>
								Play
							</ButtonLink>
							<ButtonLink
								href={resolve('/(app)/builder/[id]', { id: workout.id })}
								variant="secondary"
								size="compact"
								aria-label="Edit {workout.name}"
							>
								Edit
							</ButtonLink>
							<Button
								variant="secondary"
								size="compact"
								aria-label="Duplicate {workout.name}"
								onclick={() => duplicate(workout)}
							>
								Duplicate
							</Button>
							<Button
								variant="secondary"
								size="compact"
								aria-label="Delete {workout.name}"
								onclick={() => askToDelete(workout)}
							>
								Delete
							</Button>
						{/snippet}
					</Card>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<Dialog bind:open={confirmingDelete} title="Delete {deleting?.name}?">
	This can't be undone.
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (confirmingDelete = false)}>Cancel</Button>
		<Button variant="danger" onclick={confirmDelete}>Delete</Button>
	{/snippet}
</Dialog>
