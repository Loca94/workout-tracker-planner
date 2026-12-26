<script lang="ts">
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { balanceLevels } from '#lib/features/body/muscleLevels.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import { setsLabel } from '#lib/format/setsLabel.ts';
	import { weekLabel } from '#lib/format/weekLabel.ts';
	import { totalScore } from '#lib/model/muscleBalance.ts';
	import type { Session } from '#lib/model/session.ts';
	import { weekMuscles } from './weekMuscles';

	type Props = { sessions: Session[]; start: Date; today: Date };

	let { sessions, start, today }: Props = $props();

	const muscles = $derived(weekMuscles(sessions, start, today));
	const mostSets = $derived(Math.max(...muscles.trained.map(totalScore)));
	const untrained = $derived(muscles.untrained.map(muscleLabel).join(', ').toLowerCase());

	function width(sets: number): string {
		return `${(sets / mostSets) * 100}%`;
	}
</script>

<section aria-label="Muscle groups" class="space-y-5">
	<div class="flex flex-wrap items-baseline justify-between gap-x-4">
		<h2 class="text-lg font-bold">Muscle groups</h2>
		<p class="text-sm text-base-content/70">{weekLabel(start, today)}</p>
	</div>

	<div class="grid items-start gap-x-10 gap-y-6 sm:grid-cols-[auto_minmax(0,1fr)]">
		<BodyFigure
			levels={balanceLevels(muscles.trained)}
			class="h-64 justify-self-center text-chart sm:h-72"
		/>

		{#if muscles.trained.length === 0}
			<p class="text-base-content/70">No sets in this week.</p>
		{:else}
			<div class="space-y-5">
				<ul class="space-y-3">
					{#each muscles.trained as score (score.group)}
						<li>
							<p class="flex items-baseline justify-between gap-4">
								<span class="font-medium">{muscleLabel(score.group)}</span>
								<span class="text-lg type-number">{setsLabel(totalScore(score))}</span>
							</p>
							<div
								aria-hidden="true"
								class="mt-1 flex h-2 gap-0.5 overflow-hidden rounded-xs bg-base-content/10"
							>
								{#if score.primary > 0}
									<div class="bg-chart" style:width={width(score.primary)}></div>
								{/if}
								{#if score.secondary > 0}
									<div class="bg-chart/45" style:width={width(score.secondary)}></div>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
				<div class="space-y-2 text-sm text-base-content/70">
					<p class="flex flex-wrap gap-x-4 gap-y-1">
						<span class="flex items-center gap-1.5">
							<span class="size-3 rounded-xs bg-chart"></span> Primary, 1 per set
						</span>
						<span class="flex items-center gap-1.5">
							<span class="size-3 rounded-xs bg-chart/45"></span> Secondary, 0.5 per set
						</span>
					</p>
					{#if untrained}<p>Not trained: {untrained}</p>{/if}
				</div>
			</div>
		{/if}
	</div>
</section>
