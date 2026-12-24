import type { Streak } from '#lib/model/streak.ts';

export function streakLabel(streak: Streak): string {
	const weeks = `${streak.weeks}-week streak.`;
	return streak.includesThisWeek ? weeks : `${weeks} Train this week to keep it.`;
}
