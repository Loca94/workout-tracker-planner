import { addDays, dayKey, DAYS_PER_WEEK, weekStart } from './calendar';

export type Streak = { weeks: number; includesThisWeek: boolean };

// Consecutive weeks with a session. This week only extends the streak: until it ends, a week
// without training yet doesn't break it.
export function weekStreak(sessionDates: Date[], today: Date): Streak {
	const trainedWeeks = trainedWeekKeys(sessionDates, today);
	const thisWeek = weekStart(today);
	const includesThisWeek = trainedWeeks.has(dayKey(thisWeek));

	const lastWeek = includesThisWeek ? thisWeek : addDays(thisWeek, -DAYS_PER_WEEK);
	return { weeks: weeksInARow(trainedWeeks, lastWeek), includesThisWeek };
}

export function longestWeekStreak(sessionDates: Date[], today: Date): number {
	const trainedWeeks = trainedWeekKeys(sessionDates, today);
	let longest = 0;
	for (const date of sessionDates) {
		longest = Math.max(longest, weeksInARow(trainedWeeks, weekStart(date)));
	}
	return longest;
}

function trainedWeekKeys(sessionDates: Date[], today: Date): Set<string> {
	const weeks = new Set<string>();
	for (const date of sessionDates) {
		if (dayKey(date) <= dayKey(today)) weeks.add(dayKey(weekStart(date)));
	}
	return weeks;
}

// Counts back from `lastWeek`, a Monday.
function weeksInARow(trainedWeeks: Set<string>, lastWeek: Date): number {
	let week = lastWeek;
	let weeks = 0;
	while (trainedWeeks.has(dayKey(week))) {
		weeks += 1;
		week = addDays(week, -DAYS_PER_WEEK);
	}
	return weeks;
}
