import { describe, expect, it } from 'vitest';
import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { finish, idlePlayback, pause, resume, skipForward, start } from '#lib/engine/playback.ts';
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

		const amrap = seeded('sample-amrap');

		const session = finishedSession('s', {
			...amrap,
			playback: finish(resumed, amrap.timeline, 210_000),
			roundMarksMs: [70_000, 130_000]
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
				playback: finish(running, mobility.timeline, ms),
				roundMarksMs: []
			});

		// 10 s prep, then 60 s per side and 45 s per side.
		expect(endedAt(100_000).result).toEqual({ kind: 'intervals', completedIntervals: 0 });
		expect(endedAt(130_000).result).toEqual({ kind: 'intervals', completedIntervals: 1 });
		expect(endedAt(220_000)).toMatchObject({
			status: 'completed',
			result: { completedIntervals: 2 }
		});
	});

	it('leaves out a hold when either of its sides was skipped', () => {
		const mobility = seeded('sample-mobility');
		const { timeline } = mobility;
		const leftSkipped = skipForward(running, timeline, 20_000);

		const session = finishedSession('s', {
			...mobility,
			playback: finish(leftSkipped, timeline, 600_000),
			roundMarksMs: []
		});

		expect(sessionSchema.parse(session)).toMatchObject({
			status: 'completed',
			activeMs: 170_000,
			result: { completedIntervals: 1, skippedIntervals: [0] }
		});
	});
});
