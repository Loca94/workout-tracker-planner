<script lang="ts">
	import type { Segment, SegmentKind, Timeline } from '#lib/engine/timeline.ts';

	type Props = {
		timeline: Timeline;
		/** Sets the height. */
		class: string;
		blockTitle?: (segment: Segment) => string;
		/** Fades the blocks of every other item. */
		highlightedItemIndex?: number;
	};

	let { timeline, class: height, blockTitle, highlightedItemIndex }: Props = $props();

	const kindColour: Record<SegmentKind, string> = {
		prep: 'bg-warning',
		work: 'bg-success',
		rest: 'bg-info'
	};

	function width(segment: Segment): string {
		return `${((segment.endMs - segment.startMs) / timeline.totalMs) * 100}%`;
	}
</script>

<div class={['flex overflow-hidden rounded-field border border-base-300', height]}>
	{#each timeline.segments as segment, index (index)}
		{@const faded =
			highlightedItemIndex !== undefined && segment.itemIndex !== highlightedItemIndex}
		<div
			class={[
				kindColour[segment.kind],
				'border-r border-base-100 last:border-r-0',
				faded && 'opacity-30'
			]}
			style:width={width(segment)}
			title={blockTitle?.(segment)}
			data-kind={segment.kind}
			data-faded={faded || undefined}
		></div>
	{/each}
</div>
