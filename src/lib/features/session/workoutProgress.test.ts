import { describe, expect, it } from 'vitest';
import type { Session } from '#lib/model/session.ts';
import { workoutProgress } from './workoutProgress';

type Workout = Session['played']['workout'];

const swings = {
	kind: 'reps',
	exerciseId: 'swing',
	variationId: 'swing',
	reps: 10,
	perSide: false
} as const;

const amrap: Workout = {
	id: 'w',
	name: 'Swings',
	mode: 'amrap',
	config: { durationSec: 600 },
	items: [swings]
};
const emom: Workout = { ...amrap, mode: 'emom', config: { intervalSec: 60, intervals: 10 } };
const otherWorkout: Workout = { ...amrap, id: 'other' };
const longerAmrap: Workout = { ...amrap, config: { durationSec: 900 } };

type Played = {
	workout?: Workout;
	startedAt: number;
	roundsSec?: number[];
	loadKg?: number;
	status?: Session['status'];
};

function played({
	workout = amrap,
	startedAt,
	roundsSec = [],
	loadKg = 16,
	status = 'completed'
}: Played): Session {
	const items = workout.items.map((item) => ({
		...item,
		loadKg,
		exerciseName: item.exerciseId,
		variationName: item.variationId,
		muscles: { primary: [], secondary: [] }
	}));
	const result: Session['result'] =
		workout.mode === 'amrap'
			? { kind: 'rounds', roundDurationsMs: roundsSec.map((sec) => sec * 1000), extraReps: 0 }
			: { kind: 'intervals', completedIntervals: 10 };

	return {
		id: `s${startedAt}`,
		played: { workout, items },
		startedAt,
		endedAt: startedAt,
		activeMs: 0,
		status,
		result
	};
}

function values(session: Session, history: Session[]) {
	return workoutProgress(session, history).map(({ measure, points }) => ({
		measure,
		values: points.map((point) => point.value)
	}));
}

describe('workoutProgress', () => {
	it('charts rounds and average round time for an AMRAP, oldest first', () => {
		const latest = played({ startedAt: 3, roundsSec: [50, 70] });
		const history = [latest, played({ startedAt: 1, roundsSec: [80] })];

		expect(values(latest, history)).toEqual([
			{ measure: 'rounds', values: [1, 2] },
			{ measure: 'roundTime', values: [80, 60] }
		]);
	});

	it('charts volume for an EMOM', () => {
		const latest = played({ workout: emom, startedAt: 2, loadKg: 20 });
		const history = [played({ workout: emom, startedAt: 1 }), latest];

		expect(values(latest, history)).toEqual([{ measure: 'volume', values: [1600, 2000] }]);
	});

	it('keeps only completed sessions of the same plan, up to the last 20', () => {
		const sessions = Array.from({ length: 22 }, (_, index) =>
			played({ startedAt: index, roundsSec: Array(index).fill(60) })
		);
		const others = [
			played({ startedAt: 30, roundsSec: [60], status: 'abandoned' }),
			played({ startedAt: 31, roundsSec: [60], workout: otherWorkout }),
			played({ startedAt: 32, roundsSec: [60], workout: longerAmrap })
		];

		const [rounds] = values(sessions[0], [...sessions, ...others]);

		expect(rounds.values).toEqual(Array.from({ length: 20 }, (_, index) => index + 2));
	});

	it('leaves out a chart with fewer than two points', () => {
		const latest = played({ startedAt: 2, roundsSec: [60] });
		const history = [played({ startedAt: 1 }), latest];

		expect(values(latest, history)).toEqual([{ measure: 'rounds', values: [0, 1] }]);
		expect(values(latest, [latest])).toEqual([]);
	});
});
