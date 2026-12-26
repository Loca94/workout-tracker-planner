import { dayKey, weekStart } from '#lib/model/calendar.ts';
import { sessionMetrics } from '#lib/model/metrics.ts';
import type { Session } from '#lib/model/session.ts';
import { recentSessions, recentWeekStarts } from './recentSessions';

export type WeekTotals = { start: Date; volumeKg: number; minutes: number };

/** One entry per recent week, oldest first: a week without training counts as 0. */
export function weeklyTotals(sessions: Session[], today: Date): WeekTotals[] {
	const byWeek = Map.groupBy(recentSessions(sessions, today), (session) =>
		dayKey(weekStart(new Date(session.startedAt)))
	);

	return recentWeekStarts(today).map((start) => {
		let volumeKg = 0;
		let activeMs = 0;
		for (const session of byWeek.get(dayKey(start)) ?? []) {
			volumeKg += sessionMetrics(session).volumeKg;
			activeMs += session.activeMs;
		}
		return { start, volumeKg, minutes: Math.round(activeMs / 60_000) };
	});
}
