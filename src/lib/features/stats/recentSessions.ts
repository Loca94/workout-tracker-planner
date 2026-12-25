import { addDays, dayKey, DAYS_PER_WEEK, weekStart } from '#lib/model/calendar.ts';
import type { Session } from '#lib/model/session.ts';

export const RECENT_WEEKS = 12;

/** The Mondays of the last weeks, oldest first, up to this week's. */
export function recentWeekStarts(today: Date): Date[] {
	const thisWeek = weekStart(today);
	return Array.from({ length: RECENT_WEEKS }, (_, index) =>
		addDays(thisWeek, (index - RECENT_WEEKS + 1) * DAYS_PER_WEEK)
	);
}

export function recentSessions(sessions: Session[], today: Date): Session[] {
	const firstDay = dayKey(recentWeekStarts(today)[0]);
	const lastDay = dayKey(today);

	return sessions.filter((session) => {
		const day = dayKey(new Date(session.startedAt));
		return day >= firstDay && day <= lastDay;
	});
}
