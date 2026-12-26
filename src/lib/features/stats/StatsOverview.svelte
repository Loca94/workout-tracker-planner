<script lang="ts">
	import { longestStreakLabel, streakLabel } from '#lib/format/streakLabel.ts';
	import { longestWeekStreak, weekStreak } from '#lib/model/streak.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import SplitLayout from '#lib/ui/SplitLayout.svelte';
	import { RECENT_WEEKS } from './recentSessions';
	import TopExercises from './TopExercises.svelte';
	import TrainingWeeks from './TrainingWeeks.svelte';
	import { weeklyTotals } from './weeklyTotals';
	import WeekMuscles from './WeekMuscles.svelte';

	const today = new Date();
	const history = new LiveQuery(listSessions);

	let selectedIndex = $state(RECENT_WEEKS - 1);

	const sessions = $derived(history.current ?? []);
	const dates = $derived(sessions.map((session) => new Date(session.startedAt)));
	const streak = $derived(weekStreak(dates, today));
	const longestStreak = $derived(longestWeekStreak(dates, today));
	const weeks = $derived(weeklyTotals(sessions, today));
</script>

{#if sessions.length > 0}
	<SplitLayout panelClass="bg-card">
		{#snippet panel()}
			<div class="space-y-2">
				<h1 class="text-[min(8.4vw,3rem)] type-name">Stats</h1>
				<p>
					{#if streak.weeks > 0}
						<strong>{streakLabel(streak)}</strong>
					{/if}
					{longestStreakLabel(longestStreak)}
				</p>
			</div>
			<div class="mt-auto"><TrainingWeeks {weeks} bind:selectedIndex {today} /></div>
		{/snippet}

		<WeekMuscles {sessions} start={weeks[selectedIndex].start} {today} />
		<TopExercises {sessions} {today} />
	</SplitLayout>
{:else}
	<PageLayout title="Stats">
		{#if history.error}
			<p class="text-error-ink">Your history couldn't be loaded.</p>
		{:else if history.current === undefined}
			<p class="text-base-content/70">Loading…</p>
		{:else}
			<p class="text-base-content/70">No stats yet. The workouts you finish count here.</p>
		{/if}
	</PageLayout>
{/if}
