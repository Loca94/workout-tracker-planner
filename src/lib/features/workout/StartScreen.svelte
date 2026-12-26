<script lang="ts">
	import { resolve } from '$app/paths';
	import { ChevronLeft } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { buildTimeline } from '#lib/engine/buildTimeline.ts';
	import BellRack from '#lib/features/bell/BellRack.svelte';
	import ItemLine from '#lib/features/bell/ItemLine.svelte';
	import TimelineBar from '#lib/features/timeline/TimelineBar.svelte';
	import { formatClock } from '#lib/format/clock.ts';
	import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
	import { loadsLabel } from '#lib/format/loadsLabel.ts';
	import { modeLabel } from '#lib/format/modeLabel.ts';
	import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import Button from '#lib/ui/Button.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import SplitLayout from '#lib/ui/SplitLayout.svelte';

	type Props = { enriched: EnrichedWorkout; screenControls: Snippet; onstart: () => void };

	let { enriched, screenControls, onstart }: Props = $props();

	const { workout, items } = $derived(enriched);
	const timeline = $derived(buildTimeline(enriched, { prepSec: 0 }));
</script>

<SplitLayout panelClass="bg-card">
	{#snippet panel()}
		<div class="-mx-3 -mt-2 flex items-center justify-between">
			<a href={resolve('/(app)')} class="btn min-h-11 btn-ghost">
				<ChevronLeft aria-hidden="true" class="-ml-1 size-5" /> Home
			</a>
			{@render screenControls()}
		</div>
		<PosterTitle text={workout.name} />
		<div class="@container mt-auto space-y-4 lg:space-y-6">
			<div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
				<p>
					{modeLabel(workout.mode)} with {exerciseCountLabel(items.length)}
					<span class="mt-1 block text-[min(9rem,24cqi)] type-number">
						{formatClock(timeline.totalMs)}
					</span>
				</p>
				<BellRack {items} class="h-14 lg:h-20" />
			</div>
			<TimelineBar {timeline} {items} class="h-9 lg:h-14" />
		</div>
	{/snippet}

	<section class="space-y-5">
		<h2 class="text-lg font-bold lg:text-2xl">{loadsLabel(items) ?? 'No kettlebells needed'}</h2>
		<ol aria-label="Exercises" class="space-y-4">
			{#each items as item, index (index)}
				<li><ItemLine {item} class="text-xl lg:text-3xl" /></li>
			{/each}
		</ol>
	</section>

	<!-- On a phone it stays in reach at the bottom of the screen. -->
	<div class="max-lg:h-20 lg:mt-auto">
		<div
			class="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:bg-base-100 max-lg:px-5 max-lg:pt-3 max-lg:pb-[max(1.25rem,env(safe-area-inset-bottom))]"
		>
			<Button size="xl" class="w-full" onclick={onstart}>Start</Button>
		</div>
	</div>
</SplitLayout>
