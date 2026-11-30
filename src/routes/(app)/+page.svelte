<script lang="ts">
	import { resolve } from '$app/paths';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import { sampleWorkouts } from '#lib/model/sampleWorkouts.ts';
</script>

<svelte:head>
	<title>Workouts</title>
</svelte:head>

<main class="mx-auto max-w-2xl space-y-4 p-4">
	<h1 class="text-2xl font-bold">Workouts</h1>

	<ul class="space-y-3">
		{#each sampleWorkouts as workout (workout.id)}
			<li class="flex items-center justify-between gap-4 rounded bg-surface-raised p-4">
				<div>
					<p class="font-semibold">{workout.name}</p>
					<p class="text-sm text-muted">{modeLabel(workout.mode)}</p>
				</div>
				<a
					href={resolve('/workout/[id]', { id: workout.id })}
					aria-label="Start {workout.name}"
					class="flex min-h-14 items-center rounded bg-accent px-6 font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					Start
				</a>
			</li>
		{/each}
	</ul>
</main>
