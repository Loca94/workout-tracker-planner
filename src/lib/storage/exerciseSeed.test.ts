import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Exercise } from '#lib/model/exercise.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { db } from './db';
import { applyExerciseSeed } from './exerciseSeed';

const halo: Exercise = {
	id: 'halo',
	name: 'Halo',
	category: 'kettlebell',
	muscles: { primary: ['shoulders'], secondary: ['grip', 'core'] },
	variations: [
		{ id: 'halo', name: 'Halo', perSide: false },
		{ id: 'squat-halo', name: 'Squat halo', perSide: false }
	],
	defaultVariationId: 'halo'
};

const pigeon: Exercise = {
	id: 'pigeon',
	name: 'Pigeon',
	category: 'mobility',
	muscles: { primary: ['hips', 'glutes'], secondary: [] },
	variations: [{ id: 'pigeon', name: 'Pigeon', perSide: true }],
	defaultVariationId: 'pigeon'
};

const kneelingHalo = { id: 'kneeling-halo', name: 'Kneeling halo', perSide: false };

function variationIds(exercise: Exercise | undefined): string[] | undefined {
	return exercise?.variations.map((variation) => variation.id);
}

beforeEach(async () => {
	await db.exercises.clear();
	await db.seededIds.clear();
});

describe('applyExerciseSeed', () => {
	it('adds the whole starter library on the first run', async () => {
		await applyExerciseSeed();

		expect(await db.exercises.count()).toBe(seedExercises.length);
		expect(await db.exercises.get('halo')).toEqual(
			seedExercises.find((exercise) => exercise.id === 'halo')
		);
	});

	it('changes nothing when run again', async () => {
		await applyExerciseSeed([halo]);
		await applyExerciseSeed([halo]);

		expect(await db.exercises.toArray()).toEqual([halo]);
	});

	it('keeps your edits', async () => {
		await applyExerciseSeed([halo]);
		await db.exercises.put({ ...halo, name: 'My halo' });

		await applyExerciseSeed([halo]);

		expect((await db.exercises.get('halo'))?.name).toBe('My halo');
	});

	it("doesn't bring back an exercise you deleted", async () => {
		await applyExerciseSeed([halo]);
		await db.exercises.delete('halo');

		await applyExerciseSeed([halo]);

		expect(await db.exercises.get('halo')).toBeUndefined();
	});

	it("doesn't bring back a variation you removed", async () => {
		await applyExerciseSeed([halo]);
		await db.exercises.put({ ...halo, variations: [halo.variations[0]] });

		await applyExerciseSeed([halo]);

		expect(variationIds(await db.exercises.get('halo'))).toEqual(['halo']);
	});

	it('adds a new exercise and a new variation from a later seed, keeping your edits', async () => {
		await applyExerciseSeed([halo]);
		await db.exercises.put({ ...halo, name: 'My halo' });

		await applyExerciseSeed([{ ...halo, variations: [...halo.variations, kneelingHalo] }, pigeon]);

		const stored = await db.exercises.get('halo');
		expect(stored?.name).toBe('My halo');
		expect(variationIds(stored)).toEqual(['halo', 'squat-halo', 'kneeling-halo']);
		expect(await db.exercises.get('pigeon')).toEqual(pigeon);
	});

	it("doesn't bring back a deleted exercise when the seed adds a variation to it", async () => {
		await applyExerciseSeed([halo]);
		await db.exercises.delete('halo');

		await applyExerciseSeed([{ ...halo, variations: [...halo.variations, kneelingHalo] }]);

		expect(await db.exercises.get('halo')).toBeUndefined();
	});

	it('keeps an exercise of yours that already has a seed id', async () => {
		const mine: Exercise = { ...pigeon, name: 'My pigeon' };
		await db.exercises.put(mine);

		await applyExerciseSeed([pigeon]);

		expect(await db.exercises.get('pigeon')).toEqual(mine);
	});
});
