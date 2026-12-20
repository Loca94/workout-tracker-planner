import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Exercise } from '#lib/model/exercise.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { db } from './db';
import {
	deleteExercise,
	getExercise,
	listExercises,
	saveExercise,
	workoutsUsingExercise,
	workoutsUsingVariation
} from './exerciseRepo';

const halo = seedExercises.find((exercise) => exercise.id === 'halo')!;

const clean: Exercise = {
	id: 'clean',
	name: 'Clean',
	category: 'kettlebell',
	muscles: { primary: ['glutes'], secondary: [] },
	variations: [{ id: 'clean', name: 'Clean', perSide: true }],
	defaultVariationId: 'clean'
};

beforeEach(async () => {
	await db.exercises.clear();
	await db.workouts.clear();
});

describe('saveExercise', () => {
	it('saves an exercise that can be read back', async () => {
		expect(await saveExercise(clean)).toEqual({ ok: true });
		expect(await getExercise('clean')).toEqual(clean);
	});

	it('asks the browser to keep the storage after a save', async () => {
		const persist = vi.fn(async () => true);
		vi.stubGlobal('navigator', { storage: { persist } });

		await saveExercise(clean);
		vi.unstubAllGlobals();

		expect(persist).toHaveBeenCalledOnce();
	});

	it('stores the trimmed values', async () => {
		await saveExercise({ ...clean, name: '  Clean  ' });

		expect((await getExercise('clean'))?.name).toBe('Clean');
	});

	it('refuses an invalid exercise with readable problems and writes nothing', async () => {
		const result = await saveExercise({ ...clean, name: '', defaultVariationId: 'snatch' });

		expect(result).toEqual({
			ok: false,
			problems: [
				'Name is required',
				'The default variation must be one of the exercise’s variations'
			]
		});
		expect(await getExercise('clean')).toBeUndefined();
	});

	it('refuses to drop a variation a saved workout uses', async () => {
		await db.exercises.bulkPut(seedExercises);
		await db.workouts.bulkPut(seedWorkouts);

		const withoutSquatHalo = {
			...halo,
			variations: halo.variations.filter((variation) => variation.id !== 'squat-halo')
		};

		expect(await saveExercise(withoutSquatHalo)).toEqual({
			ok: false,
			problems: ['20-minute AMRAP uses Squat halo']
		});
		expect(await getExercise('halo')).toEqual(halo);
	});

	it('allows dropping a variation no workout uses', async () => {
		await db.exercises.bulkPut(seedExercises);
		await db.workouts.bulkPut(seedWorkouts);

		const withoutKneeling = {
			...halo,
			variations: halo.variations.filter((variation) => variation.id !== 'kneeling-halo')
		};

		expect(await saveExercise(withoutKneeling)).toEqual({ ok: true });
	});
});

describe('listExercises', () => {
	it('lists by name', async () => {
		await db.exercises.bulkPut(seedExercises);

		const names = (await listExercises()).map((exercise) => exercise.name);

		expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
		expect(names).toHaveLength(seedExercises.length);
	});
});

describe('deleteExercise', () => {
	it('deletes an exercise no workout uses', async () => {
		await saveExercise(clean);

		expect(await deleteExercise('clean')).toEqual({ ok: true });
		expect(await getExercise('clean')).toBeUndefined();
	});

	it('refuses while workouts use it, naming them', async () => {
		await db.exercises.bulkPut(seedExercises);
		await db.workouts.bulkPut(seedWorkouts);

		expect(await deleteExercise('halo')).toEqual({
			ok: false,
			problems: ['Halo is used by: 20-minute AMRAP, Swing, squat, halo EMOM']
		});
		expect(await getExercise('halo')).toEqual(halo);
	});

	it('treats a missing exercise as already deleted', async () => {
		expect(await deleteExercise('nope')).toEqual({ ok: true });
	});
});

describe('workoutsUsingExercise', () => {
	it('names the workouts that use the exercise, A to Z', async () => {
		await db.exercises.bulkPut(seedExercises);
		await db.workouts.bulkPut(seedWorkouts);

		expect(await workoutsUsingExercise('halo')).toEqual([
			'20-minute AMRAP',
			'Swing, squat, halo EMOM'
		]);
		expect(await workoutsUsingExercise('snatch')).toEqual([]);
	});
});

describe('workoutsUsingVariation', () => {
	it('names only the workouts that use that variation', async () => {
		await db.exercises.bulkPut(seedExercises);
		await db.workouts.bulkPut(seedWorkouts);

		expect(await workoutsUsingVariation('halo', 'squat-halo')).toEqual(['20-minute AMRAP']);
		expect(await workoutsUsingVariation('halo', 'kneeling-halo')).toEqual([]);
	});
});
