import type { Streak } from '#lib/model/streak.ts';

export function streakLabel(streak: Streak): string {
	const weeks = `${streak.weeks}-week streak.`;
	return streak.includesThisWeek ? weeks : `${weeks} Train this week to keep it.`;
}

export function longestStreakLabel(weeks: number): string {
	return `Longest streak: ${weeks === 1 ? '1 week' : `${weeks} weeks`}.`;
}
