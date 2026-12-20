<script lang="ts" generics="Item extends { key: string }">
	import { GripVertical } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { clampDistance, dropIndex, rowShift } from './dragReorder';

	type Props = {
		items: Item[];
		/** Names the list. */
		label: string;
		handleLabel: (index: number) => string;
		onmove: (from: number, to: number) => void;
		/** One item. The drag handle sits over its top left corner, so leave room for it. */
		row: Snippet<[Item, number]>;
	};

	let { items, label, handleLabel, onmove, row }: Props = $props();

	// Part of each zone can be covered: a pinned bar at the top, the phone's navigation at the bottom.
	const TOP_EDGE_PX = 128;
	const BOTTOM_EDGE_PX = 144;
	const SCROLL_PX = 8;

	type Drag = {
		pointerId: number;
		from: number;
		to: number;
		distance: number;
		atEnd: boolean;
		sizes: number[];
	};

	let drag: Drag | undefined = $state.raw();

	let list: HTMLOListElement;
	let startPageY = 0;
	let pointerY = 0;
	let frame = 0;

	$effect(() => () => cancelAnimationFrame(frame));

	/** Closes the row if it is open, and returns the height it has then. */
	function closeRow(item: HTMLElement): number {
		const details = item.querySelector<HTMLDetailsElement>('details[open]');
		if (!details) return item.offsetHeight;

		const borders = details.offsetHeight - details.clientHeight;
		const height = details.querySelector('summary')!.offsetHeight + borders;
		details.open = false;
		return height;
	}

	function rowSizes(from: number): number[] {
		const gap = parseFloat(getComputedStyle(list).rowGap);

		return Array.from(list.querySelectorAll<HTMLElement>(':scope > li'), (item, index) => {
			const height = index === from ? closeRow(item) : item.offsetHeight;
			return height + gap;
		});
	}

	function start(event: PointerEvent & { currentTarget: HTMLElement }, from: number): void {
		if (drag || event.button !== 0) return;

		event.currentTarget.setPointerCapture(event.pointerId);
		pointerY = event.clientY;
		startPageY = pointerY + window.scrollY;
		drag = {
			pointerId: event.pointerId,
			from,
			to: from,
			distance: 0,
			atEnd: false,
			sizes: rowSizes(from)
		};
		frame = requestAnimationFrame(scrollNearEdges);
	}

	// Measured on the page, not the screen, so the row stays under the pointer while scrolling.
	function follow(): void {
		if (!drag) return;

		const wanted = pointerY + window.scrollY - startPageY;
		const distance = clampDistance(drag.sizes, drag.from, wanted);
		const to = dropIndex(drag.sizes, drag.from, distance);
		drag = { ...drag, distance, to, atEnd: distance !== wanted };
	}

	function scrollNearEdges(): void {
		if (!drag) return;

		const up = pointerY < TOP_EDGE_PX && drag.distance < 0;
		const down = pointerY > window.innerHeight - BOTTOM_EDGE_PX && drag.distance > 0;

		if ((up || down) && !drag.atEnd) {
			window.scrollBy(0, up ? -SCROLL_PX : SCROLL_PX);
			follow();
		}

		frame = requestAnimationFrame(scrollNearEdges);
	}

	function move(event: PointerEvent): void {
		if (event.pointerId !== drag?.pointerId) return;

		pointerY = event.clientY;
		follow();
	}

	function stop(): void {
		drag = undefined;
		cancelAnimationFrame(frame);
	}

	function drop(event: PointerEvent): void {
		if (event.pointerId !== drag?.pointerId) return;

		const { from, to } = drag;
		stop();
		if (to !== from) onmove(from, to);
	}

	// A cancelled pointer loses its capture without a pointerup: the row goes back.
	function abandon(event: PointerEvent): void {
		if (event.pointerId === drag?.pointerId) stop();
	}

	function transform(index: number): string | undefined {
		if (!drag) return undefined;

		const offset =
			index === drag.from ? drag.distance : rowShift(drag.sizes, drag.from, drag.to, index);
		return `translateY(${offset}px)`;
	}
</script>

<ol bind:this={list} aria-label={label} class="flex flex-col gap-2">
	{#each items as item, index (item.key)}
		<li
			class={[
				'relative rounded-box',
				drag && drag.from !== index && 'transition-transform',
				drag?.from === index && 'z-5 shadow-lg'
			]}
			style:transform={transform(index)}
		>
			{@render row(item, index)}
			<!-- Out of the tab order: it only drags, and keyboards have other ways to reorder. -->
			<button
				type="button"
				tabindex="-1"
				aria-label={handleLabel(index)}
				class="absolute start-0 top-2 flex size-14 cursor-grab touch-none items-center justify-center opacity-60 select-none [-webkit-touch-callout:none]"
				onpointerdown={(event) => start(event, index)}
				onpointermove={move}
				onpointerup={drop}
				onlostpointercapture={abandon}
				oncontextmenu={(event) => event.preventDefault()}
			>
				<GripVertical aria-hidden="true" />
			</button>
		</li>
	{/each}
</ol>
