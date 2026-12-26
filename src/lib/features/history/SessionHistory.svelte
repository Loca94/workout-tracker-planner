<script lang="ts">
	import { resolve } from '$app/paths';
	import BellRack from '#lib/features/bell/BellRack.svelte';
	import { sessionResult } from '#lib/features/session/sessionResult.ts';
	import { formatClock } from '#lib/format/clock.ts';
	import { weekdayShortLabel } from '#lib/format/dateLabel.ts';
	import { minutesLabel } from '#lib/format/minutesLabel.ts';
	import { sessionCountLabel } from '#lib/format/sessionCountLabel.ts';
	import { weekLabel } from '#lib/format/weekLabel.ts';
	import { dayKey } from '#lib/model/calendar.ts';
	import type { Session } from '#lib/model/session.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import { listSessions } from '#lib/storage/sessionRepo.ts';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import { sessionWeeks } from './sessionWeeks';

	const history = new LiveQuery(listSessions);
	const today = new Date();

	const weeks = $derived(history.current && sessionWeeks(history.current));
</script>

{#snippet row(session: Session)}
	{@const day = new Date(session.startedAt)}
	<a
		href={resolve('/(app)/history/[id]', { id: session.id })}
		class="col-span-full flex items-center gap-4 py-3"
	>
		<span class="grid w-14 shrink-0 place-items-center gap-1 rounded-box bg-card py-2">
			<span class="text-xs font-medium">{weekdayShortLabel(day)}</span>
			<span class="text-2xl type-number">{day.getDate()}</span>
		</span>
		<span class="min-w-0 flex-1">
			<span class="block text-lg leading-snug font-semibold">{session.played.workout.name}</span>
			<span class="block text-sm text-base-content/70">{sessionResult(session)}</span>
			{#if session.status === 'abandoned'}
				<span class="mt-1 badge badge-sm badge-warning">Ended early</span>
			{/if}
		</span>
		<span class="flex shrink-0 flex-col items-end gap-1">
			<span class="text-2xl type-number">{formatClock(session.activeMs)}</span>
			<BellRack items={session.played.items} class="h-7" />
		</span>
	</a>
{/snippet}

<PageLayout title="History">
	{#if history.error}
		<p class="text-error-ink">Your history couldn't be loaded.</p>
	{:else if weeks === undefined}
		<p class="text-base-content/70">Loading…</p>
	{:else if weeks.length === 0}
		<p class="text-base-content/70">No sessions yet. The workouts you finish show up here.</p>
	{:else}
		<div class="grid gap-x-12 gap-y-8 lg:grid-cols-2">
			{#each weeks as week (dayKey(week.start))}
				{@const label = weekLabel(week.start, today)}
				<section aria-label={label}>
					<div class="flex flex-wrap items-baseline justify-between gap-x-4">
						<h2 class="text-lg font-bold">{label}</h2>
						<p class="text-sm text-base-content/70">
							{sessionCountLabel(week.sessions.length)}, {minutesLabel(
								Math.round(week.activeMs / 60_000)
							)}
						</p>
					</div>

					<List>
						{#each week.sessions as session (session.id)}
							<ListRow class="p-0 not-last:after:inset-x-0">{@render row(session)}</ListRow>
						{/each}
					</List>
				</section>
			{/each}
		</div>
	{/if}
</PageLayout>
