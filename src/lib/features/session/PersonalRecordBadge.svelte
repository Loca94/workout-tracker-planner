<script lang="ts">
	import { isPersonalRecord } from '#lib/model/personalRecord.ts';
	import type { Session } from '#lib/model/session.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';

	let { session }: { session: Session } = $props();

	// Worked out on every change, not stored: correcting or deleting any session updates it.
	const history = new LiveQuery(listSessions);
	const isRecord = $derived(
		history.current !== undefined && isPersonalRecord(session, history.current)
	);
</script>

{#if isRecord}
	<p class="badge badge-soft badge-lg badge-success">New personal record</p>
{/if}
