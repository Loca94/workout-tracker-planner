import { describe, expect, it } from 'vitest';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { finish, idlePlayback, pause, resume, start } from '#lib/engine/playback.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { sessionSchema } from '#lib/model/session.ts';
import { finishedSession } from './finishedSession';

function seeded(workoutId: string) {
	const workout = seedWorkouts.find((candidate) => candidate.id === workoutId)!;
	const result = enrichWorkout(workout, seedExercises);
	if (!result.ok) throw new Error(result.problems.join('\n'));

	return { enriched: result.enriched, timeline: buildTimeline(result.enriched) };
}

const running = start(idlePlayback, 0);

describe('finishedSession', () => {
	it('records an AMRAP ended early, with its rounds and without the pauses', () => {
		const resumed = resume(pause(running, 100_000), 160_000);

		const session = finishedSession('s', {
			...seeded('sample-amrap'),
			playback: finish(resumed, 210_000),
			roundMarksMs: [70_000, 130_000],
			extraReps: 0
		});

		expect(sessionSchema.parse(session)).toMatchObject({
			status: 'abandoned',
			startedAt: 0,
			endedAt: 210_000,
			activeMs: 150_000,
			result: { kind: 'rounds', roundDurationsMs: [60_000, 60_000] }
		});
		expect(session.played.items[2]).toMatchObject({
			variationName: 'Squat halo',
			loadKg: 12,
			muscles: { primary: expect.arrayContaining(['quads']) }
		});
	});

	it('counts a hold on each side once, after its right side', () => {
		const mobility = seeded('sample-mobility');
		const endedAt = (ms: number) =>
			finishedSession('s', {
				...mobility,
				playback: finish(running, ms),
				roundMarksMs: [],
				extraReps: 0
			});

		// 10 s prep, then 60 s per side and 45 s per side.
		expect(endedAt(100_000).result).toEqual({ kind: 'intervals', completedIntervals: 0 });
		expect(endedAt(130_000).result).toEqual({ kind: 'intervals', completedIntervals: 1 });
		expect(endedAt(220_000)).toMatchObject({
			status: 'completed',
			result: { completedIntervals: 2 }
		});
	});
});
