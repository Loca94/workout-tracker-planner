<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Timer from '#lib/features/workout/Timer.svelte';
	import { clearActiveSession } from '#lib/storage/activeSessionRepo.ts';
	import { getWorkout } from '#lib/storage/workoutRepo.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	async function discard(): Promise<void> {
		await clearActiveSession();
		// The saved copy can outlive the workout: then there is nothing left to show here.
		if (!(await getWorkout(data.enriched.workout.id))) return goto(resolve('/(app)'));
		// Loads the workout as it is now: the saved copy may be older.
		await invalidateAll();
	}
</script>

<svelte:head>
	<title>{data.enriched.workout.name}</title>
</svelte:head>

{#key data}
	<Timer enriched={data.enriched} timeline={data.timeline} saved={data.saved} ondiscard={discard} />
{/key}
