<script lang="ts">
	import { amrapResultLabel } from '#lib/format/amrapResultLabel.ts';
	import { dayMonthShortLabel } from '#lib/format/dateLabel.ts';
	import { kilogramsLabel } from '#lib/format/kilogramsLabel.ts';
	import { roundTimeLabel } from '#lib/format/roundTimeLabel.ts';
	import type { Session } from '#lib/model/session.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import LineChart from '#lib/ui/charts/LineChart.svelte';
	import { workoutProgress, type ProgressMeasure } from './workoutProgress';

	let { session }: { session: Session } = $props();

	const MEASURES: Record<
		ProgressMeasure,
		{ title: string; valueHeading: string; formatValue: (value: number) => string }
	> = {
		rounds: {
			title: 'Rounds',
			valueHeading: 'Rounds',
			formatValue: (rounds) => amrapResultLabel(rounds, 0)
		},
		roundTime: {
			title: 'Average round time, in seconds (lower is faster)',
			valueHeading: 'Per round',
			formatValue: roundTimeLabel
		},
		volume: { title: 'Volume, in kg', valueHeading: 'Volume', formatValue: kilogramsLabel }
	};

	const history = new LiveQuery(listSessions);
	const charts = $derived(workoutProgress(session, history.current ?? []));
</script>

{#if charts.length > 0}
	<section class="space-y-4">
		<h2 class="text-lg font-semibold">Progress</h2>
		{#each charts as chart (chart.measure)}
			{@const measure = MEASURES[chart.measure]}
			<div class="space-y-2" aria-label={measure.title} role="group">
				<h3 class="font-semibold">{measure.title}</h3>
				<LineChart
					points={chart.points.map((point) => ({
						label: dayMonthShortLabel(point.date),
						value: point.value
					}))}
					formatValue={measure.formatValue}
					labelHeading="Session"
					valueHeading={measure.valueHeading}
					initialIndex={chart.points.findIndex((point) => point.sessionId === session.id)}
				/>
			</div>
		{/each}
	</section>
{/if}
