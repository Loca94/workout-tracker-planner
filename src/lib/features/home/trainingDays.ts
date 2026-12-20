export type DaySession = { date: Date; workoutName: string; minutes: number };

export type Range = 'week' | 'month';

export type Totals = { sessions: number; minutes: number };

export const DAYS_PER_WEEK = 7;

export function dayKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Weeks start on Monday.
export function weekStart(date: Date): Date {
	const daysSinceMonday = (date.getDay() + 6) % DAYS_PER_WEEK;
	return addDays(date, -daysSinceMonday);
}

// Every day of the last `weeks` weeks, from a Monday to the Sunday of the current week.
export function graphDates(today: Date, weeks: number): Date[] {
	const first = addDays(weekStart(today), -(weeks - 1) * DAYS_PER_WEEK);
	return Array.from({ length: weeks * DAYS_PER_WEEK }, (_, index) => addDays(first, index));
}

export function inRange(date: Date, range: Range, today: Date): boolean {
	if (dayKey(date) > dayKey(today)) return false;
	if (range === 'week') return dayKey(date) >= dayKey(weekStart(today));
	return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
}

export function rangeTotals(sessions: DaySession[], range: Range, today: Date): Totals {
	const counted = sessions.filter((session) => inRange(session.date, range, today));
	const minutes = counted.reduce((total, session) => total + session.minutes, 0);
	return { sessions: counted.length, minutes };
}

export function intensity(minutes: number): 0 | 1 | 2 | 3 {
	if (minutes === 0) return 0;
	if (minutes < 10) return 1;
	if (minutes < 20) return 2;
	return 3;
}

// Narrow screens show about 3 months, wider ones 6, very wide ones up to a year.
export function graphWeeks(widthPx: number): number {
	if (widthPx < 500) return 13;
	return Math.min(53, Math.max(26, Math.floor(widthPx / 48)));
}

// The Monday of each column where a new month begins, to label it; undefined elsewhere.
export function monthStarts(dates: Date[]): (Date | undefined)[] {
	const mondays = dates.filter((_, index) => index % DAYS_PER_WEEK === 0);

	return mondays.map((monday, column) => {
		// The first column is labelled only if the next label leaves it enough room.
		const neighbour = mondays[column === 0 ? 1 : column - 1];
		const sameMonth = neighbour?.getMonth() === monday.getMonth();
		return (column === 0 ? sameMonth : !sameMonth) ? monday : undefined;
	});
}
