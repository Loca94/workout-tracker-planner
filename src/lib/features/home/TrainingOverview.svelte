<script lang="ts">
	import {
		dayMonthLabel,
		monthShortLabel,
		weekdayLabel,
		weekdayShortLabel
	} from '#lib/format/dateLabel.ts';
	import { minutesLabel } from '#lib/format/minutesLabel.ts';
	import { sessionCountLabel } from '#lib/format/sessionCountLabel.ts';
	import { streakLabel } from '#lib/format/streakLabel.ts';
	import { dayKey, DAYS_PER_WEEK } from '#lib/model/calendar.ts';
	import { weekStreak } from '#lib/model/streak.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import Heatmap, { type HeatmapCell } from '#lib/ui/Heatmap.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import {
		daySessions,
		graphDates,
		graphWeeks,
		inRange,
		intensity,
		monthStarts,
		rangeTotals,
		type DaySession,
		type Range
	} from './trainingDays';

	const today = new Date();
	const history = new LiveQuery(listSessions);
	const rangeOptions: { value: Range; label: string }[] = [
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	];

	let range: Range = $state('week');
	let selectedId = $state(dayKey(today));
	let width = $state(0);

	const sessions = $derived(daySessions(history.current ?? []));
	const sessionsByDay = $derived(Map.groupBy(sessions, (session) => dayKey(session.date)));
	const totals = $derived(rangeTotals(sessions, range, today));
	const streak = $derived(
		weekStreak(
			sessions.map((session) => session.date),
			today
		)
	);
	const dates = $derived(graphDates(today, graphWeeks(width)));
	const cells = $derived(dates.map(toCell));
	const columnLabels = $derived(
		monthStarts(dates).map((monday) => (monday ? monthShortLabel(monday) : ''))
	);
	const rowLabels = $derived(dates.slice(0, DAYS_PER_WEEK).map(weekdayShortLabel));
	const selected = $derived(dates.find((date) => dayKey(date) === selectedId) ?? today);

	function sessionsOn(date: Date): DaySession[] {
		return sessionsByDay.get(dayKey(date)) ?? [];
	}

	function toCell(date: Date): HeatmapCell {
		const minutes = sessionsOn(date).reduce((total, session) => total + session.minutes, 0);

		return {
			id: dayKey(date),
			label: `${weekdayLabel(date)} ${dayMonthLabel(date)}`,
			level: intensity(minutes),
			faded: !inRange(date, range, today),
			hidden: dayKey(date) > dayKey(today)
		};
	}

	function details(date: Date): string {
		const done = sessionsOn(date).map(
			(session) => `${session.workoutName}, ${minutesLabel(Math.round(session.minutes))}`
		);
		return done.length === 0 ? 'No session.' : `${done.join('; ')}.`;
	}
</script>

<div class="flex flex-wrap items-start justify-between gap-4">
	<div>
		<h1 class="text-5xl font-extrabold tracking-tight md:text-7xl">{weekdayLabel(today)}</h1>
		<p class="text-lg text-base-content/70">{dayMonthLabel(today)}</p>
	</div>
	<ToggleGroup label="Show" hideLabel options={rangeOptions} bind:value={range} />
</div>

<section aria-label="Training" class="card bg-card">
	<div class="card-body gap-4 p-4 md:p-6">
		{#if history.error}
			<p class="text-error">Your history couldn't be loaded.</p>
		{:else if history.current === undefined}
			<p class="text-base-content/70">Loading…</p>
		{:else}
			<p class="text-xl">
				<strong>{sessionCountLabel(totals.sessions)}</strong> and
				<strong>{minutesLabel(Math.round(totals.minutes))}</strong> this {range}.
			</p>
			{#if streak.weeks > 0}
				<p>{streakLabel(streak)}</p>
			{/if}
		{/if}

		<div class="flex flex-col gap-3" bind:clientWidth={width}>
			{#if width > 0}
				<Heatmap {cells} {columnLabels} {rowLabels} currentId={dayKey(today)} bind:selectedId>
					<p aria-live="polite" class="text-sm">
						<strong>{weekdayLabel(selected)} {dayMonthLabel(selected)}.</strong>
						{details(selected)}
					</p>
				</Heatmap>
			{/if}
		</div>
	</div>
</section>
