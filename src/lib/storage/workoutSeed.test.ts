import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Workout } from '#lib/model/workout.ts';
import { db } from './db';
import { applyWorkoutSeed } from './workoutSeed';

const tabata = seedWorkouts.find((workout) => workout.id === 'sample-tabata')!;
const mobility = seedWorkouts.find((workout) => workout.id === 'sample-mobility')!;

beforeEach(async () => {
	await db.workouts.clear();
	await db.seededIds.clear();
});

describe('applyWorkoutSeed', () => {
	it('adds every starter workout on the first run', async () => {
		await applyWorkoutSeed();

		expect(await db.workouts.count()).toBe(seedWorkouts.length);
		expect(await db.workouts.get('sample-tabata')).toEqual(tabata);
	});

	it('changes nothing when run again', async () => {
		await applyWorkoutSeed([tabata]);
		await applyWorkoutSeed([tabata]);

		expect(await db.workouts.toArray()).toEqual([tabata]);
	});

	it('keeps your edits', async () => {
		await applyWorkoutSeed([tabata]);
		await db.workouts.put({ ...tabata, name: 'My Tabata' });

		await applyWorkoutSeed([tabata]);

		expect((await db.workouts.get(tabata.id))?.name).toBe('My Tabata');
	});

	it("doesn't bring back a workout you deleted", async () => {
		await applyWorkoutSeed([tabata]);
		await db.workouts.delete(tabata.id);

		await applyWorkoutSeed([tabata]);

		expect(await db.workouts.get(tabata.id)).toBeUndefined();
	});

	it('adds a new workout from a later seed', async () => {
		await applyWorkoutSeed([tabata]);

		await applyWorkoutSeed([tabata, mobility]);

		expect(await db.workouts.get(mobility.id)).toEqual(mobility);
	});

	it('keeps a workout of yours that already has a seed id', async () => {
		const mine: Workout = { ...tabata, name: 'My Tabata' };
		await db.workouts.put(mine);

		await applyWorkoutSeed([tabata]);

		expect(await db.workouts.get(tabata.id)).toEqual(mine);
	});
});
