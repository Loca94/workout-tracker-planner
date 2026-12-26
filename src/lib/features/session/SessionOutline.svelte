<script lang="ts">
	import { buildTimeline } from '#lib/engine/buildTimeline.ts';
	import BellRack from '#lib/features/bell/BellRack.svelte';
	import TimelineBar from '#lib/features/timeline/TimelineBar.svelte';
	import { formatClock } from '#lib/format/clock.ts';
	import type { Session } from '#lib/model/session.ts';
	import PersonalRecordBadge from './PersonalRecordBadge.svelte';
	import { sessionResult } from './sessionResult';
	import { undoneSegments } from './undoneSegments';

	let { session }: { session: Session } = $props();

	const timeline = $derived(buildTimeline(session.played, { prepSec: 0 }));
	const undone = $derived(undoneSegments(session.result, timeline));
</script>

<div class="@container space-y-4 lg:space-y-6">
	<p class="text-2xl font-bold lg:text-4xl">{sessionResult(session)}</p>
	<PersonalRecordBadge {session} />
	<div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
		<p>
			<span class="block text-sm opacity-80">Total time</span>
			<span class="mt-1 block text-[min(9rem,24cqi)] type-number">
				{formatClock(session.activeMs)}
			</span>
		</p>
		<BellRack items={session.played.items} class="h-14 lg:h-20" />
	</div>
	<TimelineBar
		{timeline}
		items={session.played.items}
		class="h-9 lg:h-14"
		isFaded={(segment) => undone.has(segment)}
	/>
</div>
