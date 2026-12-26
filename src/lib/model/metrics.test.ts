import { describe, expect, it } from 'vitest';
import { sessionMetrics } from './metrics';
import type { Session } from './session';

type PlayedItem = Session['played']['items'][number];

const noMuscles = { primary: [], secondary: [] };

function reps(
	exerciseId: string,
	variationId: string,
	count: number,
	extra: { loadKg?: number; perSide?: boolean } = {}
): PlayedItem {
	return {
		kind: 'reps',
		exerciseId,
		variationId,
		exerciseName: exerciseId,
		variationName: variationId,
		muscles: noMuscles,
		reps: count,
		perSide: false,
		...extra
	};
}

const plankHold: PlayedItem = {
	kind: 'hold',
	exerciseId: 'plank',
	variationId: 'plank',
	exerciseName: 'plank',
	variationName: 'plank',
	muscles: noMuscles,
	holdSec: 30,
	perSide: false
};

function session(items: PlayedItem[], result: Session['result']): Session {
	const workout: Session['played']['workout'] =
		result.kind === 'rounds'
			? { id: 'w', name: 'W', mode: 'amrap', config: { durationSec: 600 }, items }
			: { id: 'w', name: 'W', mode: 'emom', config: { intervalSec: 60, intervals: 10 }, items };

	return {
		id: 's',
		played: { workout, items },
		startedAt: 0,
		endedAt: 1,
		activeMs: 1,
		status: 'completed',
		result
	};
}

describe('sessionMetrics', () => {
	it('counts AMRAP rounds, both sides of per-side items and extra reps in the total only', () => {
		const metrics = sessionMetrics(
			session(
				[
					reps('swing', 'two-hand', 10, { loadKg: 16 }),
					reps('lunge', 'lunge', 5, { perSide: true, loadKg: 8 }),
					reps('swing', 'one-hand', 6, { loadKg: 12 }),
					reps('push-up', 'push-up', 8)
				],
				{ kind: 'rounds', roundDurationsMs: [60_000, 80_000, 70_000], extraReps: 7 }
			)
		);

		expect(metrics.exercises).toEqual([
			{
				exerciseId: 'swing',
				exerciseName: 'swing',
				muscles: noMuscles,
				reps: 48,
				volumeKg: 3 * (160 + 72),
				heaviestKg: 16
			},
			{
				exerciseId: 'lunge',
				exerciseName: 'lunge',
				muscles: noMuscles,
				reps: 30,
				volumeKg: 240,
				heaviestKg: 8
			},
			{
				exerciseId: 'push-up',
				exerciseName: 'push-up',
				muscles: noMuscles,
				reps: 24,
				volumeKg: 0
			}
		]);
		expect(metrics.totalReps).toBe(48 + 30 + 24 + 7);
		expect(metrics.volumeKg).toBe(696 + 240);
		expect(metrics.averageRoundMs).toBe(70_000);
	});

	it('cycles the items over the completed intervals and skips holds', () => {
		const metrics = sessionMetrics(
			session(
				[reps('swing', 'two-hand', 10, { loadKg: 16 }), plankHold, reps('squat', 'goblet', 5)],
				{
					kind: 'intervals',
					completedIntervals: 7
				}
			)
		);

		expect(metrics.exercises.map(({ exerciseId, reps }) => [exerciseId, reps])).toEqual([
			['swing', 30],
			['squat', 10]
		]);
		expect(metrics.averageRoundMs).toBeUndefined();
	});

	it('leaves out the skipped intervals, whichever item they were', () => {
		const metrics = sessionMetrics(
			session([reps('swing', 'two-hand', 10, { loadKg: 16 }), reps('squat', 'goblet', 5)], {
				kind: 'intervals',
				completedIntervals: 4,
				skippedIntervals: [0, 2]
			})
		);

		expect(metrics.exercises.map(({ exerciseId, reps }) => [exerciseId, reps])).toEqual([
			['swing', 10],
			['squat', 15]
		]);
		expect(metrics.volumeKg).toBe(160);
	});
});
