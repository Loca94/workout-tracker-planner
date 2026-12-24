export function weekdayLabel(date: Date): string {
	return date.toLocaleDateString('en-GB', { weekday: 'long' });
}

export function weekdayShortLabel(date: Date): string {
	return date.toLocaleDateString('en-GB', { weekday: 'short' });
}

export function dayMonthLabel(date: Date): string {
	return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

export function monthShortLabel(date: Date): string {
	return date.toLocaleDateString('en-GB', { month: 'short' });
}

export function sessionDayLabel(date: Date): string {
	return `${weekdayShortLabel(date)} ${dayMonthLabel(date)}`;
}

export function dayMonthShortLabel(date: Date): string {
	return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
