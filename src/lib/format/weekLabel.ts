import { addDays, dayKey, DAYS_PER_WEEK, weekStart } from '#lib/model/calendar.ts';
import { dayMonthLabel } from './dateLabel';

export function weekLabel(start: Date, today: Date): string {
	const thisWeek = weekStart(today);
	if (dayKey(start) === dayKey(thisWeek)) return 'This week';
	if (dayKey(start) === dayKey(addDays(thisWeek, -DAYS_PER_WEEK))) return 'Last week';

	const end = addDays(start, DAYS_PER_WEEK - 1);
	const dates = `${dayMonthLabel(start)} – ${dayMonthLabel(end)}`;

	return end.getFullYear() === today.getFullYear() ? dates : `${dates} ${end.getFullYear()}`;
}
