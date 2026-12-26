<script lang="ts">
	import { resolve } from '$app/paths';
	import { Copy, Pencil, Play, Plus, Star, Trash2 } from '@lucide/svelte';
	import WorkoutOutline from '#lib/features/timeline/WorkoutOutline.svelte';
	import type { Workout } from '#lib/model/workout.ts';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import {
		deleteWorkout,
		duplicateWorkout,
		listWorkouts,
		setFavourite
	} from '#lib/storage/workoutRepo.ts';
	import Alert from '#lib/ui/Alert.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';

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

<PageLayout title="Workouts">
	{#snippet actions()}
		<ButtonLink href={resolve('/(app)/builder/new')} aria-label="New workout">
			<Plus aria-hidden="true" class="-ml-1" /> New
		</ButtonLink>
	{/snippet}

	{#if problems.length > 0}
		<Alert>
			Couldn't duplicate: {problems.join(' ')}
		</Alert>
	{/if}

	{#if library.error}
		<p class="text-error-ink">The workouts couldn't be loaded.</p>
	{:else if library.current === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if library.current.workouts.length === 0}
		<p class="text-base-content/70">No workouts yet.</p>
	{:else}
		{@const exercises = library.current.exercises}
		<ul aria-label="Workouts" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
			{#each library.current.workouts as workout (workout.id)}
				<li>
					<Card class="h-full">
						<div class="flex items-start justify-between gap-2">
							<h2 class="text-xl leading-snug font-bold">{workout.name}</h2>
							<Button
								variant="ghost"
								size="compact"
								class="-mt-3 -mr-3 border-transparent bg-transparent text-kettlebell"
								aria-label="Favourite {workout.name}"
								aria-pressed={workout.favourite ?? false}
								onclick={() => setFavourite(workout.id, !workout.favourite)}
							>
								<Star aria-hidden="true" fill={workout.favourite ? 'currentColor' : 'none'} />
							</Button>
						</div>
						<div class="mt-auto">
							<WorkoutOutline {workout} {exercises} />
						</div>
						{#snippet actions()}
							<ButtonLink
								href={resolve('/workout/[id]', { id: workout.id })}
								class="max-w-40 grow"
								aria-label="Play {workout.name}"
							>
								<Play aria-hidden="true" fill="currentColor" />
							</ButtonLink>
							<ButtonLink
								href={resolve('/(app)/builder/[id]', { id: workout.id })}
								variant="ghost"
								size="compact"
								class="ml-auto"
								aria-label="Edit {workout.name}"
							>
								<Pencil aria-hidden="true" />
							</ButtonLink>
							<Button
								variant="ghost"
								size="compact"
								aria-label="Duplicate {workout.name}"
								onclick={() => duplicate(workout)}
							>
								<Copy aria-hidden="true" />
							</Button>
							<Button
								variant="ghost"
								size="compact"
								aria-label="Delete {workout.name}"
								onclick={() => askToDelete(workout)}
							>
								<Trash2 aria-hidden="true" />
							</Button>
						{/snippet}
					</Card>
				</li>
			{/each}
		</ul>
	{/if}
</PageLayout>

<Dialog bind:open={confirmingDelete} title="Delete {deleting?.name}?">
	This can't be undone.
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (confirmingDelete = false)}>Cancel</Button>
		<Button variant="danger" onclick={confirmDelete}>Delete</Button>
	{/snippet}
</Dialog>
