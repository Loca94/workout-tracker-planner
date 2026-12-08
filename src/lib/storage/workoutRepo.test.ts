import 'fake-indexeddb/auto';
import { liveQuery } from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { sampleExercises } from '#lib/model/sampleExercises.ts';
import { sampleWorkouts } from '#lib/model/sampleWorkouts.ts';
import type { Workout } from '#lib/model/workout.ts';
import { db } from './db';
import { deleteWorkout, getWorkout, listWorkouts, saveWorkout } from './workoutRepo';

const emom = sampleWorkouts.find((workout) => workout.id === 'sample-emom')!;

beforeEach(async () => {
	await db.exercises.clear();
	await db.workouts.clear();
	await db.exercises.bulkPut(sampleExercises);
});

describe('saveWorkout', () => {
	it.each(sampleWorkouts.map((workout) => [workout.id, workout]))(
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
			items: [{ ...swing, exerciseId: 'snatch' }, squat, { ...halo, variationId: 'upside-down' }]
		};

		expect(await saveWorkout(broken)).toEqual({
			ok: false,
			problems: [
				'Row 1: the exercise "snatch" doesn\'t exist',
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
		await db.workouts.bulkPut(sampleWorkouts);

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

describe('deleteWorkout', () => {
	it('deletes it', async () => {
		await saveWorkout(emom);
		await deleteWorkout(emom.id);

		expect(await getWorkout(emom.id)).toBeUndefined();
		expect(await listWorkouts()).toEqual([]);
	});
});
