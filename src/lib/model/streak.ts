import { addDays, dayKey, DAYS_PER_WEEK, weekStart } from './calendar';

export type Streak = { weeks: number; includesThisWeek: boolean };

// Consecutive weeks with a session. This week only extends the streak: until it ends, a week
// without training yet doesn't break it.
export function weekStreak(sessionDates: Date[], today: Date): Streak {
	const trainedWeeks = new Set<string>();
	for (const date of sessionDates) {
		if (dayKey(date) <= dayKey(today)) trainedWeeks.add(dayKey(weekStart(date)));
	}

	const thisWeek = weekStart(today);
	const includesThisWeek = trainedWeeks.has(dayKey(thisWeek));

	let week = includesThisWeek ? thisWeek : addDays(thisWeek, -DAYS_PER_WEEK);
	let weeks = 0;
	while (trainedWeeks.has(dayKey(week))) {
		weeks += 1;
		week = addDays(week, -DAYS_PER_WEEK);
	}

	return { weeks, includesThisWeek };
}
