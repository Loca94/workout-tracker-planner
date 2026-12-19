<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import { LeaveGuard } from '#lib/features/leaveGuard.svelte.ts';
	import { emomTotalLabel } from '#lib/format/emomTotalLabel.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
	import type { Workout } from '#lib/model/workout.ts';
	import { saveWorkout } from '#lib/storage/workoutRepo.ts';
	import Button from '#lib/ui/Button.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import { changeMode, draftFromWorkout, holdsOnly, workoutFromDraft } from './workoutDraft';

	type Props = {
		workout: Workout;
		exercises: Exercise[];
		/** The path of the page before this one. */
		cameFrom: string | undefined;
	};

	let { workout, exercises, cameFrom }: Props = $props();

	// The form edits a copy taken when it opens; later changes to the stored workout don't reach it.
	const original = untrack(() => $state.snapshot(workout));
	let draft = $state(draftFromWorkout(original));
	const initialDraft = JSON.stringify(draft);

	const enriched = enrichWorkout(
		original,
		untrack(() => $state.snapshot(exercises))
	);
	const onlyHolds = holdsOnly(original.items);

	let problems: string[] = $state([]);
	let saving = $state(false);

	const guard = new LeaveGuard(() => JSON.stringify(draft) !== initialDraft);

	const homePath = resolve('/(app)');

	// Going back, rather than forward, keeps the history clean.
	function goBack(): void {
		if (cameFrom === homePath) history.back();
		else void goto(homePath, { replace: true });
	}

	const modeOptions = (['amrap', 'emom', 'intervals'] as const).map((mode) => ({
		value: mode,
		label: modeLabel(mode)
	}));

	async function save(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		saving = true;
		const result = await saveWorkout(workoutFromDraft($state.snapshot(draft), original));
		saving = false;

		if (!result.ok) {
			problems = result.problems;
			return;
		}

		guard.allow();
		goBack();
	}
</script>

<svelte:head>
	<title>Edit {original.name}</title>
</svelte:head>

<main class="mx-auto max-w-2xl p-4">
	<form onsubmit={save} class="space-y-6">
		<h1 class="text-2xl font-bold">Edit {original.name}</h1>

		{#if problems.length > 0}
			<div role="alert" class="rounded border border-danger p-4 text-danger">
				<p class="font-semibold">The workout couldn't be saved:</p>
				<ul class="list-disc pl-5">
					{#each problems as problem, index (index)}
						<li>{problem}</li>
					{/each}
				</ul>
			</div>
		{/if}

		<label class="block space-y-1">
			<span class="font-medium">Name</span>
			<input
				bind:value={draft.name}
				required
				maxlength={60}
				class="min-h-12 w-full rounded border border-muted/40 px-3"
			/>
		</label>

		<ToggleGroup
			label="Mode"
			options={modeOptions}
			bind:value={() => draft.mode, (mode) => changeMode(draft, mode)}
		/>

		<section aria-label="Settings" class="space-y-4">
			{#if draft.mode === 'amrap'}
				<Stepper label="Duration (minutes)" bind:value={draft.amrapMinutes} min={1} max={60} />
			{:else if draft.mode === 'emom'}
				<Stepper
					label="Interval (seconds)"
					bind:value={draft.emom.intervalSec}
					min={5}
					max={600}
					step={5}
				/>
				<Stepper label="Intervals" bind:value={draft.emom.intervals} min={1} max={100} />
				<p class="text-muted">{emomTotalLabel(draft.emom.intervals, draft.emom.intervalSec)}</p>
			{:else}
				{#if !onlyHolds}
					<Stepper
						label="Work (seconds)"
						bind:value={draft.intervals.workSec}
						min={5}
						max={600}
						step={5}
					/>
				{/if}
				<Stepper
					label="Rest (seconds)"
					bind:value={draft.intervals.restSec}
					min={0}
					max={600}
					step={5}
				/>
				{#if !onlyHolds}
					<Stepper label="Rounds" bind:value={draft.intervals.rounds} min={1} max={100} />
				{/if}
				<label class="flex min-h-11 items-center gap-3">
					<input type="checkbox" bind:checked={draft.ownRestBetweenRounds} class="size-5" />
					<span class="font-medium">Different rest between rounds</span>
				</label>
				{#if draft.ownRestBetweenRounds}
					<Stepper
						label="Rest between rounds (seconds)"
						bind:value={draft.restBetweenRoundsSec}
						min={0}
						max={600}
						step={5}
					/>
				{/if}
			{/if}
		</section>

		<section class="space-y-2">
			<h2 class="text-lg font-semibold">Exercises</h2>
			{#if enriched.ok}
				<ol aria-label="Exercises" class="list-decimal pl-5">
					{#each enriched.enriched.items as item, index (index)}
						<li>{itemLabel(item)}</li>
					{/each}
				</ol>
			{:else}
				<p class="text-danger">{enriched.problems.join(' ')}</p>
			{/if}
		</section>

		<div class="flex flex-wrap gap-3">
			<Button type="submit" disabled={saving}>Save</Button>
			<Button variant="secondary" onclick={() => guard.leaveWith(goBack)}>Cancel</Button>
		</div>
	</form>
</main>

<Dialog bind:open={guard.asking} title="Discard your changes?">
	{#snippet actions()}
		<Button variant="secondary" onclick={() => guard.stay()}>Keep editing</Button>
		<Button variant="danger" onclick={() => guard.discard()}>Discard</Button>
	{/snippet}
</Dialog>
