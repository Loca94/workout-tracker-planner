import { dayKey, weekStart } from '#lib/model/calendar.ts';
import type { Session } from '#lib/model/session.ts';

export type SessionWeek = {
	start: Date;
	sessions: Session[];
	activeMs: number;
};

// Weeks and the sessions in them are newest first.
export function sessionWeeks(sessions: Session[]): SessionWeek[] {
	const newestFirst = sessions.toSorted((a, b) => b.startedAt - a.startedAt);
	const byWeek = Map.groupBy(newestFirst, (session) =>
		dayKey(weekStart(new Date(session.startedAt)))
	);

	return [...byWeek.values()].map((inWeek) => ({
		start: weekStart(new Date(inWeek[0]!.startedAt)),
		sessions: inWeek,
		activeMs: inWeek.reduce((total, session) => total + session.activeMs, 0)
	}));
}
