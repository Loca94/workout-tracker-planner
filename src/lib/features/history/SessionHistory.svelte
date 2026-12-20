<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatClock } from '#lib/format/clock.ts';
	import { sessionDayLabel } from '#lib/format/dateLabel.ts';
	import { minutesLabel } from '#lib/format/minutesLabel.ts';
	import { sessionCountLabel } from '#lib/format/sessionCountLabel.ts';
	import { weekLabel } from '#lib/format/weekLabel.ts';
	import { dayKey } from '#lib/model/calendar.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';
	import { sessionWeeks } from './sessionWeeks';

	const history = new LiveQuery(listSessions);
	const today = new Date();

	const weeks = $derived(history.current && sessionWeeks(history.current));
</script>

<PageLayout title="History" width="narrow">
	{#if history.error}
		<p class="text-error">Your history couldn't be loaded.</p>
	{:else if weeks === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if weeks.length === 0}
		<p class="text-base-content/70">No sessions yet. The workouts you finish show up here.</p>
	{:else}
		{#each weeks as week (dayKey(week.start))}
			{@const label = weekLabel(week.start, today)}
			<section aria-label={label} class="flex flex-col gap-2">
				<div class="flex flex-wrap items-baseline justify-between gap-x-4">
					<h2 class="text-lg font-bold">{label}</h2>
					<p class="text-sm text-base-content/70">
						{sessionCountLabel(week.sessions.length)}, {minutesLabel(
							Math.round(week.activeMs / 60_000)
						)}
					</p>
				</div>

				<List class="rounded-box border border-base-300 bg-base-100">
					{#each week.sessions as session (session.id)}
						<ListRow class="p-0">
							<a
								href={resolve('/(app)/history/[id]', { id: session.id })}
								class="col-span-full flex items-center justify-between gap-4 p-4"
							>
								<div>
									<p class="font-semibold">{session.played.workout.name}</p>
									<p class="text-sm text-base-content/70 tabular-nums">
										{sessionDayLabel(new Date(session.startedAt))} · {formatClock(session.activeMs)} ·
										{sessionResult(session)}
									</p>
								</div>
								{#if session.status === 'abandoned'}
									<span class="badge badge-soft">Ended early</span>
								{/if}
							</a>
						</ListRow>
					{/each}
				</List>
			</section>
		{/each}
	{/if}
</PageLayout>
