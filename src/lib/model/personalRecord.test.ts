import { describe, expect, it } from 'vitest';
import { isPersonalRecord } from './personalRecord';
import type { Session } from './session';

type Workout = Session['played']['workout'];

const swings = {
	kind: 'reps',
	exerciseId: 'swing',
	variationId: 'swing',
	reps: 10,
	perSide: false
} as const;
const squats = { ...swings, exerciseId: 'squat', variationId: 'squat', reps: 5 } as const;

const amrap: Workout = {
	id: 'w',
	name: 'Swings and squats',
	mode: 'amrap',
	config: { durationSec: 600 },
	items: [swings, squats]
};

const emom: Workout = { ...amrap, mode: 'emom', config: { intervalSec: 60, intervals: 10 } };

type Played = {
	workout?: Workout;
	loads: [number, number];
	rounds?: number;
	extraReps?: number;
	status?: Session['status'];
	skippedIntervals?: number[];
};

let nextStart = 0;

function played({
	workout = amrap,
	loads,
	rounds = 0,
	extraReps = 0,
	status = 'completed',
	skippedIntervals = []
}: Played) {
	nextStart += 1;
	const items = workout.items.map((item, index) => ({
		...item,
		loadKg: loads[index],
		exerciseName: item.exerciseId,
		variationName: item.variationId,
		muscles: { primary: [], secondary: [] }
	}));
	const result: Session['result'] =
		workout.mode === 'amrap'
			? { kind: 'rounds', roundDurationsMs: Array(rounds).fill(60_000), extraReps }
			: {
					kind: 'intervals',
					completedIntervals: 10 - skippedIntervals.length,
					skippedIntervals
				};

	return {
		id: `s${nextStart}`,
		played: { workout, items },
		startedAt: nextStart,
		endedAt: nextStart,
		activeMs: 1,
		status,
		result
	} satisfies Session;
}

describe('isPersonalRecord', () => {
	it.each([
		['AMRAP: more rounds at the same loads', amrap, { loads: [16, 12], rounds: 6 }, true],
		[
			'AMRAP: same rounds, more extra reps',
			amrap,
			{ loads: [16, 12], rounds: 5, extraReps: 9 },
			true
		],
		['AMRAP: more rounds but one item lighter', amrap, { loads: [16, 8], rounds: 7 }, false],
		['AMRAP: heavier but fewer rounds', amrap, { loads: [24, 12], rounds: 4 }, false],
		['AMRAP: abandoned', amrap, { loads: [16, 12], rounds: 6, status: 'abandoned' }, false],
		['EMOM: one item heavier, none lighter', emom, { loads: [20, 12] }, true],
		['EMOM: the same loads', emom, { loads: [16, 12] }, false],
		['EMOM: one heavier, one lighter', emom, { loads: [20, 8] }, false]
	] as const)('%s → %s', (_, workout, attempt, expected) => {
		const before = played({ workout, loads: [16, 12], rounds: 5, extraReps: 4 });
		const session = played({ workout, ...attempt, loads: [...attempt.loads] });

		expect(isPersonalRecord(session, [before, session])).toBe(expected);
	});

	it('needs an earlier completed session of the same plan to beat', () => {
		const editedPlan: Workout = {
			...amrap,
			items: [{ ...swings, reps: 12 }, squats]
		};
		const otherPlan = played({ workout: editedPlan, loads: [16, 12], rounds: 3 });
		const abandoned = played({ loads: [16, 12], rounds: 2, status: 'abandoned' });
		const session = played({ loads: [16, 12], rounds: 6 });

		expect(isPersonalRecord(session, [otherPlan, abandoned, session])).toBe(false);
		expect(isPersonalRecord(otherPlan, [otherPlan, session])).toBe(false);
	});

	it('ignores sessions with skipped intervals, as a record and as one to beat', () => {
		const first = played({ workout: emom, loads: [16, 12] });
		const heavyWithSkips = played({ workout: emom, loads: [24, 12], skippedIntervals: [4] });
		const session = played({ workout: emom, loads: [20, 12] });
		const history = [first, heavyWithSkips, session];

		expect(isPersonalRecord(heavyWithSkips, history)).toBe(false);
		expect(isPersonalRecord(session, history)).toBe(true);
	});
});
