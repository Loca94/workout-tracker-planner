<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { formatClock } from '#lib/format/clock.ts';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import DeleteSession from '#lib/features/session/DeleteSession.svelte';
	import ExtraReps from '#lib/features/session/ExtraReps.svelte';
	import PersonalRecordBadge from '#lib/features/session/PersonalRecordBadge.svelte';
	import RoundDurationList from '#lib/features/session/RoundDurationList.svelte';
	import type { SavedSession } from '#lib/features/session/savedSession.svelte.ts';
	import SessionFields from '#lib/features/session/SessionFields.svelte';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';

	let { record }: { record: SavedSession } = $props();

	const session = $derived(record.current);
</script>

<div class="flex flex-1 flex-col items-center gap-6 lg:min-h-0 lg:overflow-y-auto">
	<div class="space-y-1">
		<p class="text-5xl font-bold">Done</p>
		{#if session.status === 'abandoned'}
			<p class="text-lg opacity-70">Ended early</p>
		{/if}
	</div>

	<p class="text-3xl font-bold">{sessionResult(session)}</p>
	<PersonalRecordBadge {session} />
	<ExtraReps {record} />
	<p class="text-xl">
		Total time <span class="font-semibold tabular-nums">{formatClock(session.activeMs)}</span>
	</p>

	<div class="w-full max-w-sm">
		<SessionFields {record} />
	</div>

	{#if session.result.kind === 'rounds' && session.result.roundDurationsMs.length > 0}
		<div class="w-full max-w-sm">
			<RoundDurationList durationsMs={session.result.roundDurationsMs} />
		</div>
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
		<DeleteSession {record} ondeleted={() => goto(resolve('/(app)'))} />
	</div>
</div>
