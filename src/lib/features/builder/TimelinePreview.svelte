<script lang="ts">
	import TimelineBar from '#lib/features/timeline/TimelineBar.svelte';
	import { formatClock } from '#lib/format/clock.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { previewTimeline } from './previewTimeline';
	import type { WorkoutDraft } from './workoutDraft';

	type Props = { draft: WorkoutDraft; exercises: Exercise[]; openRowKey: string | undefined };

	let { draft, exercises, openRowKey }: Props = $props();

	const preview = $derived(previewTimeline(draft, exercises));
	const openIndex = $derived(draft.rows.findIndex((row) => row.key === openRowKey));
</script>

{#if preview}
	<section
		aria-label="Timeline preview"
		class="sticky top-0 z-10 -mx-4 space-y-1 bg-base-100 px-4 py-2"
	>
		{#if preview.ok}
			<p>Total <strong class="tabular-nums">{formatClock(preview.timeline.totalMs)}</strong></p>
			<!-- An AMRAP has one block for all its exercises, so there is nothing to single out. -->
			<TimelineBar
				timeline={preview.timeline}
				class="h-6"
				highlightedItemIndex={openIndex === -1 || draft.mode === 'amrap' ? undefined : openIndex}
			/>
		{:else}
			<p class="text-error">{preview.problem}</p>
		{/if}
	</section>
{/if}
