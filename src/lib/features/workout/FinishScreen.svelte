<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { completedIntervalsLabel } from '#lib/format/completedIntervalsLabel.ts';
	import { NOTES_MAX_LENGTH, RPE_VALUES } from '#lib/model/session.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Field from '#lib/ui/Field.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import type { AmrapSummary } from './amrapSummary';
	import type { SavedSession } from './savedSession.svelte';
	import { withExtraReps, withLoad } from './sessionEdits';

	type Props = {
		record: SavedSession;
		summary: AmrapSummary;
		totalIntervals: number;
		totalTime: string;
	};

	let { record, summary, totalIntervals, totalTime }: Props = $props();

	const session = $derived(record.current);

	let confirmingDelete = $state(false);

	function toggleRpe(rpe: number): void {
		record.change({ ...session, rpe: session.rpe === rpe ? undefined : rpe });
	}

	async function remove(): Promise<void> {
		await record.delete();
		await goto(resolve('/(app)'));
	}
</script>

<div class="flex flex-1 flex-col items-center gap-6 lg:min-h-0 lg:overflow-y-auto">
	<div class="space-y-1">
		<p class="text-5xl font-bold">Done</p>
		{#if session.status === 'abandoned'}
			<p class="text-lg opacity-70">Ended early</p>
		{/if}
	</div>

	{#if session.result.kind === 'rounds'}
		<p class="text-3xl font-bold">{summary.result}</p>
		<Stepper
			label="Extra reps"
			bind:value={
				() => (session.result.kind === 'rounds' ? session.result.extraReps : 0),
				(reps) => record.change(withExtraReps(session, reps))
			}
		/>
	{:else}
		<p class="text-3xl font-bold">
			{completedIntervalsLabel(session.result.completedIntervals, totalIntervals)}
		</p>
	{/if}
	<p class="text-xl">Total time <span class="font-semibold tabular-nums">{totalTime}</span></p>

	<div class="flex w-full max-w-sm flex-col gap-4 text-left">
		<div role="group" aria-labelledby="rpe-label" class="space-y-1">
			<span id="rpe-label" class="font-medium">How hard was it? (RPE)</span>
			<div class="flex gap-2">
				{#each RPE_VALUES as rpe (rpe)}
					<Chip class="flex-1" selected={session.rpe === rpe} onclick={() => toggleRpe(rpe)}>
						{rpe}
					</Chip>
				{/each}
			</div>
			<p class="flex justify-between text-sm opacity-70"><span>Easy</span><span>All out</span></p>
		</div>

		<Field label="Notes">
			<Textarea
				rows={3}
				maxlength={NOTES_MAX_LENGTH}
				value={session.notes ?? ''}
				oninput={(event) =>
					record.change({ ...session, notes: event.currentTarget.value || undefined })}
			/>
		</Field>

		<Disclosure label="Change loads">
			<div class="flex flex-col gap-3">
				{#each session.played.items as item, index (index)}
					<Stepper
						label="{item.variationName} (kg)"
						min={0}
						max={200}
						step={2}
						bind:value={() => item.loadKg ?? 0, (kg) => record.change(withLoad(session, index, kg))}
					/>
				{/each}
			</div>
		</Disclosure>
	</div>

	{#if summary.roundDurations.length > 0}
		<List ordered class="w-full max-w-sm" aria-label="Round durations">
			{#each summary.roundDurations as row (row.round)}
				<ListRow class="px-0 py-2 text-lg">
					<span>Round {row.round}</span>
					<span class="text-right tabular-nums">
						{#if row.note}
							<span class="text-sm opacity-70">{row.note}</span>
						{/if}
						{row.time}
					</span>
				</ListRow>
			{/each}
		</List>
	{/if}

	<p role="status" class="text-sm opacity-70">
		{#if record.saved}
			Saved
		{:else if record.saved === false}
			Couldn't save this session
		{/if}
	</p>
	<div class="flex flex-wrap justify-center gap-3">
		<ButtonLink href={resolve('/(app)')}>Back to home</ButtonLink>
		<Button variant="secondary" onclick={() => (confirmingDelete = true)}>Delete session</Button>
	</div>

	<Dialog bind:open={confirmingDelete} title="Delete this session?">
		It is removed from your history for good.
		{#snippet actions()}
			<Button variant="secondary" onclick={() => (confirmingDelete = false)}>Cancel</Button>
			<Button variant="danger" onclick={remove}>Delete</Button>
		{/snippet}
	</Dialog>
</div>
