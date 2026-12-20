import type { Session } from '#lib/model/session.ts';
import { describe, expect, it } from 'vitest';
import { sessionWeeks } from './sessionWeeks';

function session(id: string, day: number): Session {
	return { id, startedAt: new Date(2026, 11, day, 18).getTime(), activeMs: 60_000 } as Session;
}

describe('sessionWeeks', () => {
	it('groups from Monday to Sunday, newest first, and adds up the time trained', () => {
		const weeks = sessionWeeks([
			session('sunday', 13),
			session('tuesday', 15),
			session('monday', 14)
		]);

		expect(weeks.map((week) => week.sessions.map(({ id }) => id))).toEqual([
			['tuesday', 'monday'],
			['sunday']
		]);
		expect(weeks.map((week) => week.activeMs)).toEqual([120_000, 60_000]);
	});
});
