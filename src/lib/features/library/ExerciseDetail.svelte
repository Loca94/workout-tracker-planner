<script lang="ts">
	import { resolve } from '$app/paths';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { musclesLabel } from '#lib/format/musclesLabel.ts';
	import { effectiveMuscles, type Exercise } from '#lib/model/exercise.ts';
	import type { MuscleGroup } from '#lib/model/muscles.ts';
	import { getExercise } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';

	let { id }: { id: string } = $props();

	// null once the read is done and found nothing; undefined while it's running.
	const exercise = new LiveQuery(async () => (await getExercise(id)) ?? null);

	function details(exercise: Exercise): string {
		const load = exercise.defaultLoadKg === undefined ? [] : [`${exercise.defaultLoadKg} kg`];
		return [categoryLabel(exercise.category), ...load].join(' · ');
	}

	function muscleList(groups: MuscleGroup[]): string {
		return groups.map(muscleLabel).join(', ');
	}
</script>

<svelte:head>
	<title>{exercise.current?.name ?? 'Exercise'}</title>
</svelte:head>

<main class="mx-auto max-w-2xl space-y-6 p-4">
	<a href={resolve('/(app)/library/exercises')} class="text-accent">← Exercises</a>

	{#if exercise.error}
		<p class="text-danger">The exercise couldn't be loaded.</p>
	{:else if exercise.current === null}
		<p>This exercise doesn't exist.</p>
	{:else if exercise.current}
		{@const current = exercise.current}
		<div class="flex items-start justify-between gap-4">
			<div>
				<h1 class="text-2xl font-bold">{current.name}</h1>
				<p class="text-muted">{details(current)}</p>
			</div>
			<ButtonLink
				variant="secondary"
				href={resolve('/(app)/library/exercises/[id]/edit', { id: current.id })}
			>
				Edit
			</ButtonLink>
		</div>

		<section>
			<h2 class="text-lg font-semibold">Muscles</h2>
			{#if current.muscles.primary.length > 0}
				<p>Primary: {muscleList(current.muscles.primary)}</p>
			{/if}
			{#if current.muscles.secondary.length > 0}
				<p>Secondary: {muscleList(current.muscles.secondary)}</p>
			{/if}
		</section>

		{#if current.howTo}
			<section>
				<h2 class="text-lg font-semibold">How to</h2>
				<p>{current.howTo}</p>
			</section>
		{/if}

		{#if current.tips?.length}
			<section>
				<h2 class="text-lg font-semibold">Tips</h2>
				<ul class="list-disc pl-5">
					{#each current.tips as tip, index (index)}<li>{tip}</li>{/each}
				</ul>
			</section>
		{/if}

		{#if current.avoid?.length}
			<section>
				<h2 class="text-lg font-semibold">Avoid</h2>
				<ul class="list-disc pl-5">
					{#each current.avoid as line, index (index)}<li>{line}</li>{/each}
				</ul>
			</section>
		{/if}

		<section>
			<h2 class="text-lg font-semibold">Variations</h2>
			<ul aria-label="Variations">
				{#each current.variations as variation (variation.id)}
					<li class="border-b border-surface-raised py-3">
						<p class="font-semibold">
							{variation.name}
							{#if variation.id === current.defaultVariationId}
								<span class="text-sm font-normal text-muted">· default</span>
							{/if}
							{#if variation.perSide}
								<span class="text-sm font-normal text-muted">· each side</span>
							{/if}
						</p>
						{#if variation.addsMuscles}
							<p class="text-sm">
								Trains: {musclesLabel(effectiveMuscles(current, variation.id))}
							</p>
						{/if}
						{#if variation.howTo}<p class="text-sm">{variation.howTo}</p>{/if}
						{#each variation.tips ?? [] as tip, index (index)}
							<p class="text-sm text-muted">Tip: {tip}</p>
						{/each}
						{#each variation.avoid ?? [] as line, index (index)}
							<p class="text-sm text-muted">Avoid: {line}</p>
						{/each}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</main>
