<script lang="ts">
	import { resolve } from '$app/paths';
	import { ChevronLeft } from '@lucide/svelte';
	import { effectiveMuscles, findVariation, type Exercise } from '#lib/model/exercise.ts';
	import { exerciseGuide } from '#lib/model/exerciseGuide.ts';
	import { getExercise } from '#lib/storage/exerciseRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import MissingPage from '#lib/ui/MissingPage.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import SplitLayout from '#lib/ui/SplitLayout.svelte';
	import { categoryPanel } from './categoryColour';
	import ExercisePoster from './ExercisePoster.svelte';
	import GuideMark from './GuideMark.svelte';
	import VariationPicker from './VariationPicker.svelte';

	let { id }: { id: string } = $props();

	// null once the read is done and found nothing; undefined while it's running.
	const exercise = new LiveQuery(async () => (await getExercise(id)) ?? null);

	let pickedId: string | undefined = $state();

	function shownVariation(exercise: Exercise) {
		return (
			findVariation(exercise, pickedId ?? exercise.defaultVariationId) ?? exercise.variations[0]!
		);
	}
</script>

<svelte:head>
	<title>{exercise.current?.name ?? 'Exercise'}</title>
</svelte:head>

{#snippet lines(title: string, items: string[], kind: 'tip' | 'avoid')}
	{#if items.length > 0}
		<section>
			<h2 class="text-lg font-bold">{title}</h2>
			<ul class="mt-3 space-y-3">
				{#each items as item (item)}
					<li class="flex gap-3"><GuideMark {kind} />{item}</li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#if exercise.current}
	{@const current = exercise.current}
	{@const variation = shownVariation(current)}
	{@const guide = exerciseGuide(current, variation)}
	<SplitLayout panelClass={categoryPanel(current.category)}>
		{#snippet panel()}
			<div class="-mx-3 -mt-2 flex justify-between">
				<a href={resolve('/(app)/library/exercises')} class="btn min-h-11 btn-ghost">
					<ChevronLeft aria-hidden="true" class="-ml-1 size-5" /> Exercises
				</a>
				<a
					href={resolve('/(app)/library/exercises/[id]/edit', { id: current.id })}
					class="btn min-h-11 btn-ghost"
				>
					Edit
				</a>
			</div>
			<PosterTitle text={current.name} />
			<ExercisePoster
				loadKg={current.defaultLoadKg}
				muscles={effectiveMuscles(current, variation.id)}
			>
				{#if variation.perSide}
					<p class="text-sm font-medium">Done on each side</p>
				{/if}
			</ExercisePoster>
			{#if current.variations.length > 1}
				<VariationPicker
					variations={current.variations}
					bind:value={() => variation.id, (picked) => (pickedId = picked)}
				/>
			{/if}
		{/snippet}

		{#if guide.howTo.length > 0}
			<section>
				<h2 class="text-lg font-bold">How to</h2>
				<div class="mt-3 space-y-4 text-xl/relaxed lg:text-2xl/relaxed">
					{#each guide.howTo as text (text)}<p>{text}</p>{/each}
				</div>
			</section>
		{/if}

		<div class="grid gap-10 sm:grid-cols-2">
			{@render lines('Tips', guide.tips, 'tip')}
			{@render lines('Avoid', guide.avoid, 'avoid')}
		</div>
	</SplitLayout>
{:else if exercise.error}
	<PageLayout>
		<p class="text-error-ink">The exercise couldn't be loaded.</p>
	</PageLayout>
{:else if exercise.current === null}
	<MissingPage
		title="This exercise doesn't exist."
		href={resolve('/(app)/library/exercises')}
		linkLabel="All exercises"
	/>
{/if}
