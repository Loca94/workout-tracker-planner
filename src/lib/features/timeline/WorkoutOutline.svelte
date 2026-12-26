<script lang="ts">
	import BellRack from '#lib/features/bell/BellRack.svelte';
	import { formatClock } from '#lib/format/clock.ts';
	import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import type { Workout } from '#lib/model/workout.ts';
	import TimelineBar from './TimelineBar.svelte';
	import { workoutTimeline } from './workoutTimeline';

	type Props = { workout: Workout; exercises: Exercise[] };

	let { workout, exercises }: Props = $props();

	const timeline = $derived(workoutTimeline(workout, exercises));
</script>

<div class="space-y-3">
	<div class="space-y-1">
		<p class="text-sm text-base-content/70">
			{modeLabel(workout.mode)} with {exerciseCountLabel(workout.items.length)}
		</p>
		<div class="flex items-end justify-between gap-4">
			{#if timeline}
				<p class="text-5xl type-number">{formatClock(timeline.totalMs)}</p>
			{/if}
			<BellRack items={workout.items} class="h-12" />
		</div>
	</div>
	{#if timeline}
		<TimelineBar {timeline} items={workout.items} class="h-8" />
	{/if}
</div>
