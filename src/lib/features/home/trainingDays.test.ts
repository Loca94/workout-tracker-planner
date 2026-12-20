import { describe, expect, it } from 'vitest';
import { dayKey } from '#lib/model/calendar.ts';
import { graphDates, rangeTotals, type DaySession } from './trainingDays';

function session(month: number, day: number): DaySession {
	return { date: new Date(2026, month - 1, day), workoutName: 'Swing Tabata', minutes: 10 };
}

describe('rangeTotals', () => {
	it('counts a week from Monday, also when it began in the previous month', () => {
		const sunday = new Date(2026, 10, 1);
		const sessions = [session(10, 25), session(10, 26), session(11, 1), session(11, 2)];

		expect(rangeTotals(sessions, 'week', sunday)).toEqual({ sessions: 2, minutes: 20 });
	});

	it('counts a month from its first day up to today', () => {
		const today = new Date(2026, 11, 20);
		const sessions = [session(11, 30), session(12, 1), session(12, 20), session(12, 21)];

		expect(rangeTotals(sessions, 'month', today)).toEqual({ sessions: 2, minutes: 20 });
	});
});

describe('graphDates', () => {
	it('runs from a Monday to the Sunday of this week', () => {
		const wednesday = new Date(2026, 11, 16);

		const dates = graphDates(wednesday, 2);

		expect(dates.map(dayKey)).toHaveLength(14);
		expect(dayKey(dates[0]!)).toBe('2026-12-07');
		expect(dayKey(dates[13]!)).toBe('2026-12-20');
	});
});
