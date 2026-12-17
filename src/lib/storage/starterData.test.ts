import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { db } from './db';
import { applyStarterData } from './starterData';

describe('applyStarterData', () => {
	it('adds the starter exercises and workouts', async () => {
		await applyStarterData();

		expect(await db.exercises.count()).toBe(seedExercises.length);
		expect(await db.workouts.count()).toBe(seedWorkouts.length);
	});

	it('runs once per page load: every caller gets the same run', () => {
		expect(applyStarterData()).toBe(applyStarterData());
	});
});
