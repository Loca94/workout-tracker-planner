import { describe, expect, it } from 'vitest';
import { longestWeekStreak, weekStreak } from './streak';

const wednesday = new Date(2026, 11, 23);

function day(month: number, date: number): Date {
	return new Date(2026, month - 1, date);
}

describe('weekStreak', () => {
	it.each([
		{ case: 'no sessions', dates: [], weeks: 0, includesThisWeek: false },
		{ case: 'only this week', dates: [day(12, 21)], weeks: 1, includesThisWeek: true },
		{
			case: 'three weeks in a row, two sessions in one',
			dates: [day(12, 7), day(12, 15), day(12, 16), day(12, 22)],
			weeks: 3,
			includesThisWeek: true
		},
		{
			case: 'not trained yet this week, a Sunday to Monday run before',
			dates: [day(12, 6), day(12, 7), day(12, 20)],
			weeks: 3,
			includesThisWeek: false
		},
		{ case: 'a week missed', dates: [day(12, 8), day(12, 22)], weeks: 1, includesThisWeek: true },
		{ case: 'last trained two weeks ago', dates: [day(12, 9)], weeks: 0, includesThisWeek: false },
		{ case: 'a session after today', dates: [day(12, 26)], weeks: 0, includesThisWeek: false }
	])('$case: $weeks weeks', ({ dates, weeks, includesThisWeek }) => {
		expect(weekStreak(dates, wednesday)).toEqual({ weeks, includesThisWeek });
	});
});

describe('longestWeekStreak', () => {
	it('finds the longest run of weeks, even when it is over', () => {
		const threeWeeks = [day(11, 2), day(11, 10), day(11, 22)];
		const current = [day(12, 15), day(12, 22)];

		expect(longestWeekStreak([...current, ...threeWeeks], wednesday)).toBe(3);
		expect(longestWeekStreak([], wednesday)).toBe(0);
	});
});
