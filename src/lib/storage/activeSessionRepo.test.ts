import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { ActiveSession } from '#lib/model/activeSession.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { getActiveSession, saveActiveSession } from './activeSessionRepo';

const HOUR_MS = 60 * 60 * 1000;

const result = enrichWorkout(seedWorkouts[0], seedExercises);
if (!result.ok) throw new Error(result.problems.join('\n'));

const session: ActiveSession = {
	enriched: result.enriched,
	playback: { status: 'running', startedAt: 0, pausedTotalMs: 0, skipOffsetMs: 0 },
	roundMarksMs: [],
	savedAt: 0
};

describe('getActiveSession', () => {
	it('forgets a session saved more than 6 hours ago', async () => {
		await saveActiveSession(session);

		expect(await getActiveSession(6 * HOUR_MS)).toMatchObject(session);
		expect(await getActiveSession(6 * HOUR_MS + 1)).toBeUndefined();
	});
});
