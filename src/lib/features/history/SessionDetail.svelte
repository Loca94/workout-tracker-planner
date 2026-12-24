<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { formatClock } from '#lib/format/clock.ts';
	import { sessionDayLabel } from '#lib/format/dateLabel.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { getSession } from '#lib/storage/sessionRepo.ts';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import DeleteSession from '#lib/features/session/DeleteSession.svelte';
	import ExtraReps from '#lib/features/session/ExtraReps.svelte';
	import PersonalRecordBadge from '#lib/features/session/PersonalRecordBadge.svelte';
	import RoundDurationList from '#lib/features/session/RoundDurationList.svelte';
	import { SavedSession } from '#lib/features/session/savedSession.svelte.ts';
	import SessionFields from '#lib/features/session/SessionFields.svelte';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';
	import WorkoutProgress from '#lib/features/session/WorkoutProgress.svelte';

	let { id }: { id: string } = $props();

	// Read once, not live: this page is what edits the session. The route re-creates it for a new id.
	// svelte-ignore state_referenced_locally
	const loading = getSession(id).then((session) => session && new SavedSession(session));
</script>

<PageLayout width="narrow">
	<a href={resolve('/(app)/history')} class="hover:underline">← History</a>

	{#await loading}
		<p class="text-base-content/70">Loading…</p>
	{:then record}
		{#if !record}
			<p>This session doesn't exist.</p>
		{:else}
			{@const session = record.current}
			<div>
				<h1 class="text-2xl font-bold">{session.played.workout.name}</h1>
				<p class="text-base-content/70 tabular-nums">
					{sessionDayLabel(new Date(session.startedAt))} · {formatClock(session.activeMs)}
				</p>
				{#if session.status === 'abandoned'}
					<span class="badge badge-soft">Ended early</span>
				{/if}
			</div>

			<div class="flex flex-col items-start gap-3">
				<p class="text-2xl font-bold">{sessionResult(session)}</p>
				<PersonalRecordBadge {session} />
				<ExtraReps {record} />
			</div>

			<section>
				<h2 class="text-lg font-semibold">Exercises</h2>
				<List ordered aria-label="Exercises">
					{#each session.played.items as item, index (index)}
						<ListRow class="px-0 py-2">
							<span class="col-span-full">{itemLabel(item)}</span>
						</ListRow>
					{/each}
				</List>
			</section>

			{#if session.result.kind === 'rounds' && session.result.roundDurationsMs.length > 0}
				<section>
					<h2 class="text-lg font-semibold">Round durations</h2>
					<RoundDurationList durationsMs={session.result.roundDurationsMs} />
				</section>
			{/if}

			<WorkoutProgress {session} />

			<SessionFields {record} />

			<p role="status" class="text-sm text-base-content/70">
				{#if record.saved}
					Saved
				{:else if record.saved === false}
					Couldn't save this session
				{/if}
			</p>

			<div>
				<DeleteSession {record} ondeleted={() => goto(resolve('/(app)/history'))} />
			</div>
		{/if}
	{:catch}
		<p class="text-error">The session couldn't be loaded.</p>
	{/await}
</PageLayout>
