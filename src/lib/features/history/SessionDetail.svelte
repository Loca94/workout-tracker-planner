<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { ChevronLeft } from '@lucide/svelte';
	import ItemLine from '#lib/features/bell/ItemLine.svelte';
	import DeleteSession from '#lib/features/session/DeleteSession.svelte';
	import ExtraReps from '#lib/features/session/ExtraReps.svelte';
	import RoundDurationList from '#lib/features/session/RoundDurationList.svelte';
	import SaveStatus from '#lib/features/session/SaveStatus.svelte';
	import { SavedSession } from '#lib/features/session/savedSession.svelte.ts';
	import SessionFields from '#lib/features/session/SessionFields.svelte';
	import SessionOutline from '#lib/features/session/SessionOutline.svelte';
	import WorkoutProgress from '#lib/features/session/WorkoutProgress.svelte';
	import { sessionDayLabel } from '#lib/format/dateLabel.ts';
	import { getSession } from '#lib/storage/sessionRepo.ts';
	import MissingPage from '#lib/ui/MissingPage.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import SplitLayout from '#lib/ui/SplitLayout.svelte';

	let { id }: { id: string } = $props();

	// Read once, not live: this page is what edits the session. The route re-creates it for a new id.
	// svelte-ignore state_referenced_locally
	const loading = getSession(id).then((session) => session && new SavedSession(session));
</script>

{#await loading}
	<PageLayout><p class="text-base-content/70">Loading…</p></PageLayout>
{:then record}
	{#if !record}
		<MissingPage
			title="This session doesn't exist."
			href={resolve('/(app)/history')}
			linkLabel="All sessions"
		/>
	{:else}
		{@const session = record.current}
		<SplitLayout panelClass="bg-card">
			{#snippet panel()}
				<a href={resolve('/(app)/history')} class="btn -mx-3 -mt-2 min-h-11 self-start btn-ghost">
					<ChevronLeft aria-hidden="true" class="-ml-1 size-5" /> History
				</a>
				<div class="space-y-2">
					<PosterTitle text={session.played.workout.name} />
					<p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
						{sessionDayLabel(new Date(session.startedAt))}
						{#if session.status === 'abandoned'}
							<span class="badge badge-warning">Ended early</span>
						{/if}
					</p>
				</div>
				<div class="mt-auto"><SessionOutline {session} /></div>
			{/snippet}

			<ExtraReps {record} />

			<section>
				<h2 class="text-lg font-bold">Exercises</h2>
				<ol aria-label="Exercises" class="mt-3 space-y-3">
					{#each session.played.items as item, index (index)}
						<li><ItemLine {item} class="text-lg" /></li>
					{/each}
				</ol>
			</section>

			{#if session.result.kind === 'rounds' && session.result.roundDurationsMs.length > 0}
				<section class="space-y-3">
					<h2 class="text-lg font-bold">Round durations</h2>
					<RoundDurationList durationsMs={session.result.roundDurationsMs} />
				</section>
			{/if}

			<WorkoutProgress {session} />

			<SessionFields {record} />

			<div class="-mx-3 flex items-center justify-between gap-4">
				<DeleteSession {record} ondeleted={() => goto(resolve('/(app)/history'))} />
				<SaveStatus {record} />
			</div>
		</SplitLayout>
	{/if}
{:catch}
	<PageLayout><p class="text-error-ink">The session couldn't be loaded.</p></PageLayout>
{/await}
