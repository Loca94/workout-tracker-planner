<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import { LeaveGuard } from '#lib/features/leaveGuard.svelte.ts';
	import { emomTotalLabel } from '#lib/format/emomTotalLabel.ts';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import type { Workout } from '#lib/model/workout.ts';
	import { saveWorkout } from '#lib/storage/workoutRepo.ts';
	import Alert from '#lib/ui/Alert.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Field from '#lib/ui/Field.svelte';
	import { moveItem } from '#lib/ui/dragReorder.ts';
	import Input from '#lib/ui/Input.svelte';
	import SortableList from '#lib/ui/SortableList.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import AddExercisesSheet from './AddExercisesSheet.svelte';
	import ExerciseRow from './ExerciseRow.svelte';
	import MuscleBalancePanel from './MuscleBalancePanel.svelte';
	import TimelinePreview from './TimelinePreview.svelte';
	import { copyRow, countRowsByExercise, newRow } from './rowDraft';
	import {
		changeMode,
		draftFromWorkout,
		emptyDraft,
		holdsOnly,
		workoutFromDraft
	} from './workoutDraft';

	type Props = {
		workout?: Workout;
		exercises: Exercise[];
		/** The path of the page before this one. */
		cameFrom: string | undefined;
	};

	let { workout, exercises, cameFrom }: Props = $props();

	// The form edits a copy taken when it opens; later changes to the stored workout don't reach it.
	const original = untrack(() => $state.snapshot(workout));
	const kept = original ?? { id: crypto.randomUUID() };
	const title = original ? `Edit ${original.name}` : 'New workout';
	let draft = $state(original ? draftFromWorkout(original) : emptyDraft());
	const initialDraft = JSON.stringify(draft);

	const onlyHolds = $derived(holdsOnly(draft.rows));
	const exercisesById = $derived(new Map(exercises.map((exercise) => [exercise.id, exercise])));

	let adding = $state(false);
	let openRowKey: string | undefined = $state();

	function trackOpenRow(key: string, open: boolean): void {
		if (open) openRowKey = key;
		else if (openRowKey === key) openRowKey = undefined;
	}

	function addRows(picked: Exercise[]): void {
		draft.rows.push(...picked.map(newRow));
	}

	function duplicate(index: number): void {
		draft.rows.splice(index + 1, 0, copyRow(draft.rows[index]!));
	}

	function remove(index: number): void {
		draft.rows.splice(index, 1);
	}

	let problems: string[] = $state([]);
	let saving = $state(false);

	const guard = new LeaveGuard(() => JSON.stringify(draft) !== initialDraft);

	const listPath = resolve('/(app)/workouts');

	// Going back, rather than forward, keeps the history clean.
	function goBack(): void {
		if (cameFrom === listPath) history.back();
		else void goto(listPath, { replace: true });
	}

	const modeOptions = (['amrap', 'emom', 'intervals'] as const).map((mode) => ({
		value: mode,
		label: modeLabel(mode)
	}));

	async function save(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		saving = true;
		const result = await saveWorkout(workoutFromDraft($state.snapshot(draft), kept));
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
	<title>{title}</title>
</svelte:head>

<PageLayout width="narrow">
	<form onsubmit={save} class="space-y-6">
		<h1 class="text-2xl font-bold">{title}</h1>

		{#if problems.length > 0}
			<Alert>
				<p class="font-semibold">The workout couldn't be saved:</p>
				<ul class="list-disc pl-5">
					{#each problems as problem, index (index)}
						<li>{problem}</li>
					{/each}
				</ul>
			</Alert>
		{/if}

		<Field label="Name">
			<Input bind:value={draft.name} required maxlength={60} class="w-full" />
		</Field>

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
				<p class="text-base-content/70">
					{emomTotalLabel(draft.emom.intervals, draft.emom.intervalSec)}
				</p>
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
				<Stepper label="Rounds" bind:value={draft.intervals.rounds} min={1} max={100} />
				<Checkbox label="Different rest between rounds" bind:checked={draft.ownRestBetweenRounds} />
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

		<TimelinePreview {draft} {exercises} {openRowKey} />

		<section class="space-y-2">
			<h2 class="text-lg font-semibold">Exercises</h2>
			<SortableList
				items={draft.rows}
				label="Exercises"
				handleLabel={(index) => `Drag exercise ${index + 1}`}
				onmove={(from, to) => moveItem(draft.rows, from, to)}
			>
				{#snippet row(item, index)}
					<ExerciseRow
						bind:row={draft.rows[index]!}
						rowNumber={index + 1}
						rowCount={draft.rows.length}
						exercise={exercisesById.get(item.exerciseId)}
						onmove={(offset) => moveItem(draft.rows, index, index + offset)}
						onduplicate={() => duplicate(index)}
						onremove={() => remove(index)}
						ontoggle={(open) => trackOpenRow(item.key, open)}
					/>
				{/snippet}
			</SortableList>
			{#if draft.rows.length === 0}
				<p class="text-base-content/70">No exercises yet.</p>
			{/if}
			<Button variant="secondary" onclick={() => (adding = true)}>Add exercises</Button>
		</section>

		{#if draft.rows.length > 0}
			<MuscleBalancePanel rows={draft.rows} {exercises} />
		{/if}

		<div class="flex flex-wrap gap-3">
			<Button type="submit" disabled={saving}>Save</Button>
			<Button variant="secondary" onclick={() => guard.leaveWith(goBack)}>Cancel</Button>
		</div>
	</form>
</PageLayout>

{#if adding}
	<AddExercisesSheet
		{exercises}
		rowCounts={countRowsByExercise(draft.rows)}
		onadd={addRows}
		onclose={() => (adding = false)}
	/>
{/if}

<Dialog bind:open={guard.asking} title="Discard your changes?">
	{#snippet actions()}
		<Button variant="secondary" onclick={() => guard.stay()}>Keep editing</Button>
		<Button variant="danger" onclick={() => guard.discard()}>Discard</Button>
	{/snippet}
</Dialog>
