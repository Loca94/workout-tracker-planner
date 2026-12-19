<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { listExercises } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { getWorkout } from '#lib/storage/workoutRepo.ts';
	import WorkoutForm from './WorkoutForm.svelte';

	let { id }: { id?: string } = $props();

	const loaded = new LiveQuery(async () => ({
		workout: id === undefined ? undefined : ((await getWorkout(id)) ?? null),
		exercises: await listExercises()
	}));

	// Read here, not in the form: the form only mounts once the workout has loaded,
	// after this navigation has finished.
	let cameFrom: string | undefined = $state();
	afterNavigate(({ from }) => {
		cameFrom = from?.url.pathname;
	});
</script>

{#if loaded.error}
	<p class="p-4 text-error">The workout couldn't be loaded.</p>
{:else if loaded.current?.workout === null}
	<p class="p-4">This workout doesn't exist.</p>
{:else if loaded.current}
	<WorkoutForm workout={loaded.current.workout} exercises={loaded.current.exercises} {cameFrom} />
{/if}
