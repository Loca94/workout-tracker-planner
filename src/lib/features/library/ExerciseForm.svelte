<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Plus } from '@lucide/svelte';
	import { untrack } from 'svelte';
	import { LeaveGuard } from '#lib/features/leaveGuard.svelte.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import type { MuscleGroup } from '#lib/model/muscles.ts';
	import {
		deleteExercise,
		saveExercise,
		workoutsUsingExercise,
		workoutsUsingVariation
	} from '#lib/storage/exerciseRepo.ts';
	import Button from '#lib/ui/Button.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import EditorLayout from '#lib/ui/EditorLayout.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Input from '#lib/ui/Input.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import Switch from '#lib/ui/Switch.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import { categoryPanel } from './categoryColour';
	import CategoryPicker from './CategoryPicker.svelte';
	import {
		draftFromExercise,
		draftMuscles,
		emptyDraft,
		emptyVariationDraft,
		exerciseFromDraft,
		rolesToMuscles,
		type MuscleRole,
		type VariationDraft
	} from './exerciseDraft';
	import ExercisePoster from './ExercisePoster.svelte';
	import LinesInput from './LinesInput.svelte';
	import MuscleRoles from './MuscleRoles.svelte';
	import VariationFields from './VariationFields.svelte';

	type Props = {
		/** Without an exercise, the form creates a new one. */
		exercise?: Exercise;
		/** The path of the page before this one. */
		cameFrom: string | undefined;
	};

	let { exercise, cameFrom }: Props = $props();

	// The form edits a copy taken when it opens; later changes to the stored exercise don't reach it.
	const original = untrack(() => $state.snapshot(exercise));
	const title = original ? `Edit ${original.name}` : 'New exercise';
	let draft = $state(original ? draftFromExercise(original) : emptyDraft());
	const initialDraft = JSON.stringify(draft);

	let problems: string[] = $state([]);
	let saving = $state(false);
	let confirmingDelete = $state(false);
	let usedBy: string[] = $state([]);
	let addedVariationId: string | undefined = $state();
	let blockedRemoval = $state({ open: false, name: '', usedBy: [] as string[] });

	const defaultGroupName = $props.id();

	const guard = new LeaveGuard(() => JSON.stringify(draft) !== initialDraft);

	const listPath = resolve('/(app)/library/exercises');
	const backPath = original
		? resolve('/(app)/library/exercises/[id]', { id: original.id })
		: listPath;

	// Going back, rather than forward, keeps the history clean and the list's filters.
	function goBack(): void {
		if (cameFrom === backPath) history.back();
		else void goto(backPath, { replace: true });
	}

	const roleAfterTap: Record<MuscleRole, MuscleRole> = {
		none: 'primary',
		primary: 'secondary',
		secondary: 'none'
	};

	function changeRole(group: MuscleGroup): void {
		draft.muscles[group] = roleAfterTap[draft.muscles[group]];
	}

	async function save(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		saving = true;
		const exercise = exerciseFromDraft($state.snapshot(draft), original, () => crypto.randomUUID());
		const result = await saveExercise(exercise);
		saving = false;

		if (!result.ok) {
			problems = result.problems;
			return;
		}

		guard.allow();
		if (original) return goBack();
		void goto(resolve('/(app)/library/exercises/[id]', { id: exercise.id }), { replace: true });
	}

	function addVariation(): void {
		const variation = emptyVariationDraft(crypto.randomUUID());
		draft.variations.push(variation);
		addedVariationId = variation.id;
	}

	// A variation that was never saved can't be in a workout.
	async function removeVariation(variation: VariationDraft): Promise<void> {
		const stored = original?.variations.some((saved) => saved.id === variation.id);
		const names = stored && original ? await workoutsUsingVariation(original.id, variation.id) : [];

		if (names.length > 0) {
			blockedRemoval = { open: true, name: variation.name, usedBy: names };
			return;
		}

		draft.variations = draft.variations.filter((kept) => kept.id !== variation.id);
	}

	async function askToDelete(): Promise<void> {
		if (!original) return;
		usedBy = await workoutsUsingExercise(original.id);
		confirmingDelete = true;
	}

	async function confirmDelete(): Promise<void> {
		if (!original) return;
		const result = await deleteExercise(original.id);

		if (!result.ok) {
			usedBy = await workoutsUsingExercise(original.id);
			return;
		}

		guard.allow();
		void goto(listPath, { replace: true });
	}
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<EditorLayout
	{title}
	problemsTitle="The exercise couldn't be saved:"
	{problems}
	{saving}
	onsubmit={save}
	oncancel={() => guard.leaveWith(goBack)}
	panelClass={[
		'flex flex-col gap-5 rounded-b-4xl p-5 transition-colors lg:rounded-none',
		categoryPanel(draft.category)
	]}
>
	{#snippet panel()}
		<div class="max-lg:hidden"><PosterTitle tag="p" text={draft.name || 'New exercise'} /></div>
		<ExercisePoster
			loadKg={draft.defaultLoadKg}
			muscles={rolesToMuscles(draft.muscles)}
			onpick={changeRole}
		>
			<p class="text-sm">Tap a muscle once for primary, twice for secondary.</p>
		</ExercisePoster>
	{/snippet}

	<div class="space-y-6">
		<Field label="Name">
			<Input bind:value={draft.name} required maxlength={60} class="w-full" />
		</Field>
		<CategoryPicker bind:category={draft.category} />
		<Field label="Default load (kg)">
			<Input
				type="number"
				bind:value={draft.defaultLoadKg}
				min={0}
				max={200}
				step={0.5}
				inputmode="decimal"
				class="w-32"
			/>
		</Field>
		{#if !original}
			<Switch label="Done on each side" bind:checked={draft.perSide} />
		{/if}
	</div>

	<section class="space-y-3">
		<h2 class="text-lg font-bold">Muscles</h2>
		<MuscleRoles bind:roles={draft.muscles} />
	</section>

	<div class="space-y-6">
		<Field label="How to">
			<Textarea bind:value={draft.howTo} maxlength={500} rows={4} />
		</Field>
		<LinesInput label="Tips" itemLabel="Tip" kind="tip" maxLength={120} bind:lines={draft.tips} />
		<LinesInput
			label="Avoid"
			itemLabel="Line"
			kind="avoid"
			maxLength={120}
			bind:lines={draft.avoid}
		/>
	</div>

	{#if original}
		<section class="space-y-3">
			<h2 class="text-lg font-bold">Variations</h2>
			{#each draft.variations as variation, index (variation.id)}
				<VariationFields
					bind:variation={draft.variations[index]!}
					bind:defaultId={draft.defaultVariationId}
					{defaultGroupName}
					category={draft.category}
					trains={draftMuscles(draft, variation)}
					isNew={variation.id === addedVariationId}
					onremove={() => removeVariation(variation)}
				/>
			{/each}
			<Button variant="dashed" class="btn-block" onclick={addVariation}>
				<Plus aria-hidden="true" class="size-5" /> Add variation
			</Button>
		</section>

		<button
			type="button"
			class="btn min-h-11 self-start btn-ghost text-error-ink"
			onclick={askToDelete}
		>
			Delete exercise
		</button>
	{/if}
</EditorLayout>

<Dialog bind:open={guard.asking} title="Discard your changes?">
	{#snippet actions()}
		<Button variant="secondary" onclick={() => guard.stay()}>Keep editing</Button>
		<Button variant="danger" onclick={() => guard.discard()}>Discard</Button>
	{/snippet}
</Dialog>

<Dialog bind:open={blockedRemoval.open} title="Can't remove {blockedRemoval.name}">
	It's used by: {blockedRemoval.usedBy.join(', ')}. Remove it from those workouts first.
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (blockedRemoval.open = false)}>OK</Button>
	{/snippet}
</Dialog>

{#if original}
	<Dialog bind:open={confirmingDelete} title="Delete {original.name}?">
		{#if usedBy.length > 0}
			It's used by: {usedBy.join(', ')}. Remove it from those workouts first.
		{:else}
			This can't be undone.
		{/if}
		{#snippet actions()}
			<Button variant="secondary" onclick={() => (confirmingDelete = false)}>
				{usedBy.length > 0 ? 'OK' : 'Cancel'}
			</Button>
			{#if usedBy.length === 0}
				<Button variant="danger" onclick={confirmDelete}>Delete</Button>
			{/if}
		{/snippet}
	</Dialog>
{/if}
