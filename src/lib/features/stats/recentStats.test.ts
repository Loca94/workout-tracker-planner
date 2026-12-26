import type { Muscles } from '#lib/model/muscles.ts';
import type { Session } from '#lib/model/session.ts';
import { describe, expect, it } from 'vitest';
import { topExercises } from './topExercises';
import { weekMuscles } from './weekMuscles';
import { weeklyTotals } from './weeklyTotals';

const wednesday = new Date(2026, 11, 23);

type Played = { date: Date; exercise?: string; name?: string; reps?: number; loadKg?: number };

/** One completed interval of one exercise, 10 minutes long. */
function played({ date, exercise = 'swing', name = exercise, reps = 10, loadKg }: Played): Session {
	return {
		startedAt: date.getTime(),
		activeMs: 600_000,
		played: {
			items: [
				{ kind: 'reps', exerciseId: exercise, exerciseName: name, reps, perSide: false, loadKg }
			]
		},
		result: { kind: 'intervals', completedIntervals: 1 }
	} as Session;
}

describe('weeklyTotals', () => {
	it('adds up the last 12 weeks from Monday to Sunday, with 0 for a week off', () => {
		const weeks = weeklyTotals(
			[
				played({ date: new Date(2026, 9, 4), loadKg: 16 }), // the Sunday before the first week
				played({ date: new Date(2026, 9, 5), loadKg: 16 }),
				played({ date: new Date(2026, 11, 14), loadKg: 16 }),
				played({ date: new Date(2026, 11, 20, 23), loadKg: 20 }),
				played({ date: new Date(2026, 11, 21) }),
				played({ date: new Date(2026, 11, 24), loadKg: 16 }) // after today
			],
			wednesday
		);

		expect(weeks[0].start).toEqual(new Date(2026, 9, 5));
		expect(weeks.map((week) => week.volumeKg)).toEqual([160, ...Array(9).fill(0), 360, 0]);
		expect(weeks.map((week) => week.sessions)).toEqual([1, ...Array(9).fill(0), 2, 1]);
		expect(weeks.map((week) => week.minutes)).toEqual([10, ...Array(9).fill(0), 20, 10]);
	});
});

describe('topExercises', () => {
	it('ranks by volume, then reps, under the latest name and with the heaviest load', () => {
		const monday = new Date(2026, 11, 21);
		const tuesday = new Date(2026, 11, 22);
		const top = topExercises(
			[
				played({ date: monday, exercise: 'swing', name: 'Swing', loadKg: 24 }),
				played({ date: tuesday, exercise: 'swing', name: 'Kettlebell swing', loadKg: 16 }),
				played({ date: monday, exercise: 'squat', loadKg: 24 }),
				played({ date: monday, exercise: 'push-up', reps: 5 }),
				played({ date: monday, exercise: 'burpee', reps: 30 }),
				played({ date: new Date(2026, 8, 1), exercise: 'too old', loadKg: 48 })
			],
			wednesday
		);

		expect(top).toEqual([
			{
				exerciseId: 'swing',
				exerciseName: 'Kettlebell swing',
				reps: 20,
				volumeKg: 400,
				heaviestKg: 24
			},
			{ exerciseId: 'squat', exerciseName: 'squat', reps: 10, volumeKg: 240, heaviestKg: 24 },
			{ exerciseId: 'burpee', exerciseName: 'burpee', reps: 30, volumeKg: 0 },
			{ exerciseId: 'push-up', exerciseName: 'push-up', reps: 5, volumeKg: 0 }
		]);
	});
});

describe('weekMuscles', () => {
	const swing: Muscles = { primary: ['glutes'], secondary: ['core'] };
	const plank: Muscles = { primary: ['core'], secondary: [] };

	function session(date: Date, result: Session['result']): Session {
		return {
			startedAt: date.getTime(),
			played: {
				items: [
					{ kind: 'reps', muscles: swing },
					{ kind: 'hold', muscles: plank }
				]
			},
			result
		} as Session;
	}

	it('adds up the sets done in one week, holds included and skipped intervals left out', () => {
		const monday = new Date(2026, 11, 14);
		const sunday = new Date(2026, 11, 20, 23);
		const nextMonday = new Date(2026, 11, 21);
		const muscles = weekMuscles(
			[
				session(monday, { kind: 'rounds', roundDurationsMs: [60_000, 60_000], extraReps: 3 }),
				session(sunday, { kind: 'intervals', completedIntervals: 3, skippedIntervals: [1] }),
				session(nextMonday, { kind: 'intervals', completedIntervals: 10 })
			],
			monday,
			wednesday
		);

		expect(muscles.trained).toEqual([
			{ group: 'core', primary: 3, secondary: 2 },
			{ group: 'glutes', primary: 4, secondary: 0 }
		]);
		expect(muscles.untrained).toContain('quads');
		expect(muscles.untrained).not.toContain('core');
	});
});
