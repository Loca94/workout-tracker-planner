<script lang="ts">
	import { dayMonthShortLabel } from '#lib/format/dateLabel.ts';
	import { kilogramsLabel } from '#lib/format/kilogramsLabel.ts';
	import { minutesLabel } from '#lib/format/minutesLabel.ts';
	import { sessionCountLabel } from '#lib/format/sessionCountLabel.ts';
	import { weekLabel } from '#lib/format/weekLabel.ts';
	import Button from '#lib/ui/Button.svelte';
	import BarChart from '#lib/ui/charts/BarChart.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import type { WeekTotals } from './weeklyTotals';

	type Props = { weeks: WeekTotals[]; selectedIndex: number; today: Date };

	let { weeks, selectedIndex = $bindable(), today }: Props = $props();

	type Measure = 'volume' | 'time';

	const measures: { value: Measure; label: string }[] = [
		{ value: 'volume', label: 'Volume' },
		{ value: 'time', label: 'Time' }
	];

	let measure: Measure = $state('volume');

	const week = $derived(weeks[selectedIndex]);
	const volume = $derived(kilogramsLabel(week.volumeKg));
	const time = $derived(minutesLabel(week.minutes));
	const chart = $derived(
		measure === 'volume'
			? {
					title: 'Volume per week, in kg',
					valueHeading: 'Volume',
					formatValue: kilogramsLabel,
					values: weeks.map(({ volumeKg }) => volumeKg)
				}
			: {
					title: 'Minutes per week',
					valueHeading: 'Time',
					formatValue: minutesLabel,
					values: weeks.map(({ minutes }) => minutes)
				}
	);
	const points = $derived(
		weeks.map(({ start }, index) => ({
			label: dayMonthShortLabel(start),
			value: chart.values[index]
		}))
	);
</script>

<section aria-label="Training by week" class="@container space-y-4">
	<div class="flex items-center gap-2">
		<h2 class="mr-auto text-xl font-bold text-balance">{weekLabel(week.start, today)}</h2>
		<Button
			variant="secondary"
			size="compact"
			aria-label="Previous week"
			disabled={selectedIndex === 0}
			onclick={() => (selectedIndex -= 1)}
		>
			<ChevronLeft aria-hidden="true" />
		</Button>
		<Button
			variant="secondary"
			size="compact"
			aria-label="Next week"
			disabled={selectedIndex === weeks.length - 1}
			onclick={() => (selectedIndex += 1)}
		>
			<ChevronRight aria-hidden="true" />
		</Button>
	</div>

	<p class="text-[min(7rem,17cqi)] type-number">{measure === 'volume' ? volume : time}</p>

	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
		<p>{sessionCountLabel(week.sessions)}, {measure === 'volume' ? time : volume}</p>
		<ToggleGroup label="Show" hideLabel options={measures} bind:value={measure} />
	</div>

	<div role="group" aria-label={chart.title}>
		<BarChart
			{points}
			formatValue={chart.formatValue}
			labelHeading="Week of"
			valueHeading={chart.valueHeading}
			bind:selectedIndex
		/>
	</div>
</section>
