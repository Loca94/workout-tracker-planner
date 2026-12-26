<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getExercise } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import MissingPage from '#lib/ui/MissingPage.svelte';
	import ExerciseForm from './ExerciseForm.svelte';

	/** Without an id, the form creates a new exercise. */
	let { id }: { id?: string } = $props();

	const exercise = new LiveQuery(async () => (id ? ((await getExercise(id)) ?? null) : undefined));

	// Read here, not in the form: the form only mounts once the exercise has loaded,
	// after this navigation has finished.
	let cameFrom: string | undefined = $state();
	afterNavigate(({ from }) => {
		cameFrom = from?.url.pathname;
	});
</script>

{#if !id}
	<ExerciseForm {cameFrom} />
{:else if exercise.error}
	<p class="p-4 text-error-ink">The exercise couldn't be loaded.</p>
{:else if exercise.current === null}
	<MissingPage
		title="This exercise doesn't exist."
		href={resolve('/(app)/library/exercises')}
		linkLabel="All exercises"
	/>
{:else if exercise.current}
	<ExerciseForm exercise={exercise.current} {cameFrom} />
{/if}
