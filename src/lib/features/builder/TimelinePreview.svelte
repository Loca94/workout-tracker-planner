<script lang="ts">
	import type { Segment } from '#lib/engine/timeline.ts';
	import BellRack from '#lib/features/bell/BellRack.svelte';
	import TimelineBar from '#lib/features/timeline/TimelineBar.svelte';
	import { formatClock } from '#lib/format/clock.ts';
	import type { Exercise } from '#lib/model/exercise.ts';
	import { previewTimeline } from './previewTimeline';
	import { itemFromRow } from './rowDraft';
	import type { WorkoutDraft } from './workoutDraft';

	type Props = { draft: WorkoutDraft; exercises: Exercise[]; openRowKey: string | undefined };

	let { draft, exercises, openRowKey }: Props = $props();

	const preview = $derived(previewTimeline(draft, exercises));
	const items = $derived(draft.rows.map(itemFromRow));
	const openIndex = $derived(draft.rows.findIndex((row) => row.key === openRowKey));

	function isOtherRow(_: Segment, itemIndex: number): boolean {
		return openIndex !== -1 && itemIndex !== openIndex;
	}
</script>

<!-- On a phone it sticks right below the editor's bar. -->
{#if preview}
	<section
		aria-label="Timeline preview"
		class="@container flex items-center gap-4 border-b border-base-content/10 bg-base-100 px-5 pb-3 max-lg:sticky max-lg:top-16 max-lg:z-10 max-lg:order-2 lg:flex-col lg:items-stretch lg:border-0 lg:bg-transparent lg:p-0"
	>
		{#if preview.ok}
			<p class="max-lg:order-last">
				<span class="font-medium max-lg:sr-only">Total</span>
				<strong class="block text-3xl type-number lg:text-[min(14rem,42cqi)]">
					{formatClock(preview.timeline.totalMs)}
				</strong>
			</p>
			<TimelineBar
				timeline={preview.timeline}
				{items}
				class="h-9 min-w-0 flex-1 lg:h-14 lg:flex-none"
				isFaded={isOtherRow}
			/>
			<div class="max-lg:hidden"><BellRack {items} class="h-16" /></div>
		{:else}
			<p class="font-medium text-error-ink">{preview.problem}</p>
		{/if}
	</section>
{/if}
