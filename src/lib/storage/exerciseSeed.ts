import { findVariation, type Exercise } from '#lib/model/exercise.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { db } from './db';

/**
 * Adds the seed exercises and variations this database has never seen.
 * Your edits are never overwritten, and what you deleted doesn't come back.
 */
export async function applyExerciseSeed(seed: Exercise[] = seedExercises): Promise<void> {
	await db.transaction('rw', db.exercises, db.seededIds, async () => {
		const seeded = new Set(await db.seededIds.toCollection().primaryKeys());
		const newIds: string[] = [];

		for (const exercise of seed) {
			newIds.push(...(await addNewParts(exercise, seeded)));
		}

		await db.seededIds.bulkPut(newIds.map((id) => ({ id })));
	});
}

function variationKey(exerciseId: string, variationId: string): string {
	return `${exerciseId}/${variationId}`;
}

/** Returns the seed ids it handled, whether it added them or found them already there. */
async function addNewParts(exercise: Exercise, seeded: Set<string>): Promise<string[]> {
	const newVariations = exercise.variations.filter(
		(variation) => !seeded.has(variationKey(exercise.id, variation.id))
	);
	const newIds = newVariations.map((variation) => variationKey(exercise.id, variation.id));

	if (!seeded.has(exercise.id)) {
		const stored = await db.exercises.get(exercise.id);
		// One of yours that already has this id is kept as it is.
		if (!stored) await db.exercises.add(exercise);
		return [exercise.id, ...newIds];
	}

	if (newVariations.length === 0) return [];

	// A deleted exercise stays deleted: its new variations are only marked as seen.
	const stored = await db.exercises.get(exercise.id);

	if (stored) {
		const missing = newVariations.filter((variation) => !findVariation(stored, variation.id));
		await db.exercises.put({ ...stored, variations: [...stored.variations, ...missing] });
	}

	return newIds;
}
