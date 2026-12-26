<script lang="ts">
	import type { Segment, Timeline } from '#lib/engine/timeline.ts';
	import { bellStyle } from '#lib/features/bell/bellColour.ts';

	type Props = {
		timeline: Timeline;
		/** The workout's exercises: their kettlebells colour the blocks. */
		items: { loadKg?: number }[];
		/** Sets the height. */
		class: string;
		blockTitle?: (segment: Segment) => string;
		isFaded?: (segment: Segment, itemIndex: number) => boolean;
	};

	let { timeline, items, class: height, blockTitle, isFaded }: Props = $props();

	const MOST_BLOCKS_WITH_GAPS = 60;

	const itemIndexes = $derived(items.map((_, index) => index));

	/** An AMRAP is one block for the whole round, so it shows every exercise. */
	function itemsIn(segment: Segment): number[] {
		if (segment.kind !== 'work') return [];
		return segment.itemIndex === undefined ? itemIndexes : [segment.itemIndex];
	}
</script>

<!-- An outline in the page's colour, like a bell's: on a coloured panel some blocks would disappear. -->
<div
	class={[
		'flex items-end rounded-xs bg-base-100 outline-3 outline-base-100',
		timeline.segments.length <= MOST_BLOCKS_WITH_GAPS && 'gap-0.5',
		height
	]}
>
	{#each timeline.segments as segment, index (index)}
		<div
			class={[
				'flex min-w-0 basis-0 overflow-hidden rounded-xs',
				segment.kind === 'work' ? 'h-full' : 'h-1/4 bg-base-content/30'
			]}
			style:flex-grow={segment.endMs - segment.startMs}
			title={blockTitle?.(segment)}
			data-kind={segment.kind}
		>
			{#each itemsIn(segment) as itemIndex (itemIndex)}
				{@const faded = isFaded?.(segment, itemIndex)}
				<span
					class={[
						'@container grid flex-1 place-items-center border-r border-(--bell-ink)/20 bg-(--bell) text-sm text-(--bell-ink) transition-opacity last:border-r-0 lg:text-base',
						faded && 'opacity-25'
					]}
					style={bellStyle(items[itemIndex]?.loadKg)}
					data-faded={faded || undefined}
				>
					<span class="hidden type-number @min-[0.8rem]:block">{itemIndex + 1}</span>
				</span>
			{/each}
		</div>
	{/each}
</div>
