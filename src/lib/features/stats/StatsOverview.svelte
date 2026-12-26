<script lang="ts">
	import { dayMonthShortLabel } from '#lib/format/dateLabel.ts';
	import { kilogramsLabel } from '#lib/format/kilogramsLabel.ts';
	import { minutesLabel } from '#lib/format/minutesLabel.ts';
	import { repsLabel } from '#lib/format/repsLabel.ts';
	import { longestStreakLabel, streakLabel } from '#lib/format/streakLabel.ts';
	import { longestWeekStreak, weekStreak } from '#lib/model/streak.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import BarChart from '#lib/ui/charts/BarChart.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import { RECENT_WEEKS } from './recentSessions';
	import { topExercises } from './topExercises';
	import WeekMuscles from './WeekMuscles.svelte';
	import { weeklyTotals } from './weeklyTotals';

	const today = new Date();
	const history = new LiveQuery(listSessions);

	const sessions = $derived(history.current ?? []);
	const dates = $derived(sessions.map((session) => new Date(session.startedAt)));
	const streak = $derived(weekStreak(dates, today));
	const longestStreak = $derived(longestWeekStreak(dates, today));
	const weeks = $derived(weeklyTotals(sessions, today));
	const exercises = $derived(topExercises(sessions, today));

	const charts = $derived([
		{
			title: 'Volume per week, in kg',
			valueHeading: 'Volume',
			formatValue: kilogramsLabel,
			points: weeks.map((week) => ({
				label: dayMonthShortLabel(week.start),
				value: week.volumeKg
			}))
		},
		{
			title: 'Minutes per week',
			valueHeading: 'Time',
			formatValue: minutesLabel,
			points: weeks.map((week) => ({ label: dayMonthShortLabel(week.start), value: week.minutes }))
		}
	]);
</script>

<PageLayout title="Stats" width="narrow">
	{#if history.error}
		<p class="text-error-ink">Your history couldn't be loaded.</p>
	{:else if history.current === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if sessions.length === 0}
		<p class="text-base-content/70">No stats yet. The workouts you finish count here.</p>
	{:else}
		<p>
			{#if streak.weeks > 0}
				<strong>{streakLabel(streak)}</strong>
			{/if}
			{longestStreakLabel(longestStreak)}
		</p>

		<section class="space-y-4">
			<div>
				<h2 class="text-lg font-bold">Last {RECENT_WEEKS} weeks</h2>
				<p class="text-sm text-base-content/70">Each week is labelled with its Monday.</p>
			</div>
			{#each charts as chart (chart.title)}
				<div class="card bg-card" role="group" aria-label={chart.title}>
					<div class="card-body gap-2 p-4 text-base">
						<h3 class="font-semibold">{chart.title}</h3>
						<BarChart
							points={chart.points}
							formatValue={chart.formatValue}
							labelHeading="Week of"
							valueHeading={chart.valueHeading}
						/>
					</div>
				</div>
			{/each}
		</section>

		<WeekMuscles {sessions} {today} />

		{#if exercises.length > 0}
			<section class="space-y-2">
				<div>
					<h2 class="text-lg font-bold">Top exercises</h2>
					<p class="text-sm text-base-content/70">
						By volume over the last {RECENT_WEEKS} weeks, then by reps.
					</p>
				</div>
				<List ordered aria-label="Top exercises" class="rounded-box bg-card">
					{#each exercises as exercise (exercise.exerciseId)}
						<ListRow>
							<div class="col-span-full flex items-baseline justify-between gap-4">
								<span class="font-semibold">{exercise.exerciseName}</span>
								<span class="text-right text-sm text-base-content/70 tabular-nums">
									{#if exercise.volumeKg > 0}{kilogramsLabel(exercise.volumeKg)} ·{/if}
									{repsLabel(exercise.reps)}
								</span>
							</div>
						</ListRow>
					{/each}
				</List>
			</section>
		{/if}
	{/if}
</PageLayout>
