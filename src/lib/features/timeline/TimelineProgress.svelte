<script lang="ts">
	import type { Timeline } from '#lib/engine/timeline.ts';
	import TimelineBar from './TimelineBar.svelte';

	type Props = {
		timeline: Timeline;
		items: { loadKg?: number }[];
		/** From 0 to 1. */
		progress: number;
		label: string;
		/** Sets the height. */
		class: string;
	};

	let { timeline, items, progress, label, class: height }: Props = $props();

	const percent = $derived(progress * 100);
</script>

<div role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} class="relative">
	<TimelineBar {timeline} {items} class={height} />
	<div
		class="absolute inset-y-0 left-0 border-r-3 border-base-content bg-base-100/75"
		style:width="{percent}%"
	></div>
</div>
