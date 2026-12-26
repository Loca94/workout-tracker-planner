<script lang="ts">
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { setsLabel } from '#lib/format/setsLabel.ts';
	import { weekLabel } from '#lib/format/weekLabel.ts';
	import { totalScore } from '#lib/model/muscleBalance.ts';
	import type { Session } from '#lib/model/session.ts';
	import Button from '#lib/ui/Button.svelte';
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { recentWeekStarts } from './recentSessions';
	import { weekMuscles } from './weekMuscles';

	type Props = { sessions: Session[]; today: Date };

	let { sessions, today }: Props = $props();

	const weekStarts = $derived(recentWeekStarts(today));
	let weeksAgo = $state(0);

	const start = $derived(weekStarts[weekStarts.length - 1 - weeksAgo]);
	const muscles = $derived(weekMuscles(sessions, start, today));
	const mostSets = $derived(Math.max(...muscles.trained.map(totalScore)));
	const untrained = $derived(muscles.untrained.map(muscleLabel).join(', ').toLowerCase());

	function width(sets: number): string {
		return `${(sets / mostSets) * 100}%`;
	}
</script>

<section aria-label="Muscle groups" class="space-y-2">
	<div>
		<h2 class="text-lg font-bold">Muscle groups</h2>
		<p class="text-sm text-base-content/70">
			Sets per week. A set counts 1 for a primary muscle (solid) and 0.5 for a secondary one
			(faded).
		</p>
	</div>

	<div class="card bg-card">
		<div class="card-body gap-4 p-4 text-base">
			<div class="flex items-center justify-between gap-2">
				<Button
					variant="secondary"
					size="compact"
					aria-label="Previous week"
					disabled={weeksAgo === weekStarts.length - 1}
					onclick={() => (weeksAgo += 1)}
				>
					<ChevronLeft aria-hidden="true" />
				</Button>
				<h3 class="text-center font-semibold">{weekLabel(start, today)}</h3>
				<Button
					variant="secondary"
					size="compact"
					aria-label="Next week"
					disabled={weeksAgo === 0}
					onclick={() => (weeksAgo -= 1)}
				>
					<ChevronRight aria-hidden="true" />
				</Button>
			</div>

			{#if muscles.trained.length === 0}
				<p class="text-base-content/70">No sets in this week.</p>
			{:else}
				<ul class="space-y-3 text-sm">
					{#each muscles.trained as score (score.group)}
						<li>
							<div class="flex justify-between gap-4">
								<span>{muscleLabel(score.group)}</span>
								<span class="text-base-content/70 tabular-nums">{setsLabel(totalScore(score))}</span
								>
							</div>
							<div aria-hidden="true" class="flex h-2 overflow-hidden rounded-full bg-base-300">
								<div class="bg-chart" style:width={width(score.primary)}></div>
								<div class="bg-chart/40" style:width={width(score.secondary)}></div>
							</div>
						</li>
					{/each}
				</ul>
				{#if untrained}
					<p class="text-sm text-base-content/70">Not trained: {untrained}</p>
				{/if}
			{/if}
		</div>
	</div>
</section>
