import 'fake-indexeddb/auto';
import { liveQuery } from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import type { Workout } from '#lib/model/workout.ts';
import { db } from './db';
import {
	deleteWorkout,
	duplicateWorkout,
	getWorkout,
	listWorkouts,
	saveWorkout
} from './workoutRepo';

const emom = seedWorkouts.find((workout) => workout.id === 'sample-emom')!;

beforeEach(async () => {
	await db.exercises.clear();
	await db.workouts.clear();
	await db.exercises.bulkPut(seedExercises);
});

describe('saveWorkout', () => {
	it.each(seedWorkouts.map((workout) => [workout.id, workout]))(
		'saves %s and reads it back',
		async (id, workout) => {
			expect(await saveWorkout(workout)).toEqual({ ok: true });
			expect(await getWorkout(id)).toEqual(workout);
		}
	);

	it('refuses an invalid workout and writes nothing', async () => {
		const result = await saveWorkout({ ...emom, items: [] });

		expect(result).toEqual({ ok: false, problems: ['A workout needs at least one exercise'] });
		expect(await getWorkout(emom.id)).toBeUndefined();
	});

	it('refuses unknown exercises and variations, row by row', async () => {
		const [swing, squat, halo] = emom.items;
		const broken: Workout = {
			...emom,
			items: [{ ...swing, exerciseId: 'jump-rope' }, squat, { ...halo, variationId: 'upside-down' }]
		};

		expect(await saveWorkout(broken)).toEqual({
			ok: false,
			problems: [
				'Row 1: the exercise "jump-rope" doesn\'t exist',
				'Row 3: Halo has no variation "upside-down"'
			]
		});
		expect(await getWorkout(emom.id)).toBeUndefined();
	});

	it('replaces the saved version', async () => {
		await saveWorkout(emom);
		await saveWorkout({ ...emom, name: 'Renamed' });

		expect((await getWorkout(emom.id))?.name).toBe('Renamed');
		expect(await listWorkouts()).toHaveLength(1);
	});
});

describe('listWorkouts', () => {
	it('lists by name', async () => {
		await db.workouts.bulkPut(seedWorkouts);

		expect((await listWorkouts()).map((workout) => workout.name)).toEqual([
			'20-minute AMRAP',
			'Hip mobility flow',
			'Swing Tabata',
			'Swing, squat, halo EMOM'
		]);
	});
});

describe('live reads', () => {
	it('see a save without reloading', async () => {
		const seen: string[][] = [];
		const subscription = liveQuery(listWorkouts).subscribe((workouts) => {
			seen.push(workouts.map((workout) => workout.id));
		});

		await expect.poll(() => seen).toEqual([[]]);
		await saveWorkout(emom);
		await expect.poll(() => seen).toEqual([[], [emom.id]]);

		subscription.unsubscribe();
	});
});

describe('duplicateWorkout', () => {
	it('saves a copy with a new id and a "(copy)" name', async () => {
		await saveWorkout(emom);

		expect(await duplicateWorkout(emom.id)).toEqual({ ok: true });

		const [original, copy] = await listWorkouts();
		expect(original).toEqual(emom);
		expect(copy).toEqual({ ...emom, id: copy.id, name: 'Swing, squat, halo EMOM (copy)' });
		expect(copy.id).not.toBe(emom.id);
	});

	it('numbers a second copy', async () => {
		await saveWorkout(emom);
		await duplicateWorkout(emom.id);
		await duplicateWorkout(emom.id);

		expect((await listWorkouts()).map((workout) => workout.name)).toEqual([
			'Swing, squat, halo EMOM',
			'Swing, squat, halo EMOM (copy 2)',
			'Swing, squat, halo EMOM (copy)'
		]);
	});

	it('refuses a workout that no longer exists', async () => {
		expect(await duplicateWorkout('gone')).toEqual({
			ok: false,
			problems: ['This workout no longer exists']
		});
	});
});

describe('deleteWorkout', () => {
	it('deletes it', async () => {
		await saveWorkout(emom);
		await deleteWorkout(emom.id);

		expect(await getWorkout(emom.id)).toBeUndefined();
		expect(await listWorkouts()).toEqual([]);
	});
});
