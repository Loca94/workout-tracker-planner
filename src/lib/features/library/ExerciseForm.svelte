<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import { LeaveGuard } from '#lib/features/leaveGuard.svelte.ts';
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { EXERCISE_CATEGORIES, type Exercise } from '#lib/model/exercise.ts';
	import {
		deleteExercise,
		saveExercise,
		workoutsUsingExercise,
		workoutsUsingVariation
	} from '#lib/storage/exerciseRepo.ts';
	import Button from '#lib/ui/Button.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import {
		draftFromExercise,
		draftMuscles,
		emptyDraft,
		emptyVariationDraft,
		exerciseFromDraft,
		type VariationDraft
	} from './exerciseDraft';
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

	const categoryOptions = EXERCISE_CATEGORIES.map((category) => ({
		value: category,
		label: categoryLabel(category)
	}));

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
	<title>{original ? `Edit ${original.name}` : 'New exercise'}</title>
</svelte:head>

<main class="mx-auto max-w-2xl p-4">
	<form onsubmit={save} class="space-y-6">
		<h1 class="text-2xl font-bold">{original ? `Edit ${original.name}` : 'New exercise'}</h1>

		{#if problems.length > 0}
			<div role="alert" class="rounded border border-danger p-4 text-danger">
				<p class="font-semibold">The exercise couldn't be saved:</p>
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

		<ToggleGroup label="Category" options={categoryOptions} bind:value={draft.category} />

		<label class="block space-y-1">
			<span class="font-medium">Default load (kg)</span>
			<input
				type="number"
				bind:value={draft.defaultLoadKg}
				min={0}
				max={200}
				step={0.5}
				inputmode="decimal"
				class="min-h-12 w-32 rounded border border-muted/40 px-3"
			/>
		</label>

		{#if !original}
			<label class="flex min-h-11 items-center gap-3">
				<input type="checkbox" bind:checked={draft.perSide} class="size-5" />
				<span class="font-medium">Done on each side</span>
			</label>
		{/if}

		<label class="block space-y-1">
			<span class="font-medium">How to</span>
			<textarea
				bind:value={draft.howTo}
				maxlength={500}
				rows={3}
				class="w-full rounded border border-muted/40 p-3"></textarea>
		</label>

		<LinesInput label="Tips" itemLabel="Tip" maxLength={120} bind:lines={draft.tips} />
		<LinesInput label="Avoid" itemLabel="Line" maxLength={120} bind:lines={draft.avoid} />

		<section class="space-y-3">
			<h2 class="text-lg font-semibold">Muscles</h2>
			<MuscleRoles bind:roles={draft.muscles} />
		</section>

		{#if original}
			<section class="space-y-4">
				<h2 class="text-lg font-semibold">Variations</h2>
				{#each draft.variations as variation, index (variation.id)}
					<VariationFields
						bind:variation={draft.variations[index]}
						bind:defaultId={draft.defaultVariationId}
						{defaultGroupName}
						trains={draftMuscles(draft, variation)}
						focusName={variation.id === addedVariationId}
						onremove={() => removeVariation(variation)}
					/>
				{/each}
				<Button variant="secondary" size="compact" onclick={addVariation}>Add variation</Button>
			</section>
		{/if}

		<div class="flex flex-wrap gap-3">
			<Button type="submit" disabled={saving}>Save</Button>
			<Button variant="secondary" onclick={() => guard.leaveWith(goBack)}>Cancel</Button>
		</div>

		{#if original}
			<Button variant="danger" onclick={askToDelete}>Delete exercise</Button>
		{/if}
	</form>
</main>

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
