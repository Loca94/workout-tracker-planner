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
