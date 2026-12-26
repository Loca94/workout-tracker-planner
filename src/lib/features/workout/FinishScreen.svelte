<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import DeleteSession from '#lib/features/session/DeleteSession.svelte';
	import ExtraReps from '#lib/features/session/ExtraReps.svelte';
	import RoundDurationList from '#lib/features/session/RoundDurationList.svelte';
	import type { SavedSession } from '#lib/features/session/savedSession.svelte.ts';
	import SaveStatus from '#lib/features/session/SaveStatus.svelte';
	import SessionFields from '#lib/features/session/SessionFields.svelte';
	import SessionOutline from '#lib/features/session/SessionOutline.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import SplitLayout from '#lib/ui/SplitLayout.svelte';

	let { record }: { record: SavedSession } = $props();

	const session = $derived(record.current);
	const endedEarly = $derived(session.status === 'abandoned');
</script>

<SplitLayout panelClass={endedEarly ? 'bg-card' : 'bg-success text-success-content'}>
	{#snippet panel()}
		<div class="space-y-2">
			<PosterTitle tag="p" text="Done" />
			<h1 class="text-xl font-semibold">{session.played.workout.name}</h1>
			{#if endedEarly}<span class="badge badge-warning">Ended early</span>{/if}
		</div>
		<div class="mt-auto"><SessionOutline {session} /></div>
	{/snippet}

	<ExtraReps {record} />
	<SessionFields {record} />

	{#if session.result.kind === 'rounds' && session.result.roundDurationsMs.length > 0}
		<section class="space-y-3">
			<h2 class="text-lg font-bold">Round durations</h2>
			<RoundDurationList durationsMs={session.result.roundDurationsMs} />
		</section>
	{/if}

	<div class="flex flex-wrap items-center gap-4">
		<ButtonLink href={resolve('/(app)')}>Back to home</ButtonLink>
		<DeleteSession {record} ondeleted={() => goto(resolve('/(app)'))} />
		<SaveStatus {record} />
	</div>
</SplitLayout>
