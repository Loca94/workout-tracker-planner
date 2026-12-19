import { findVariation, type Exercise } from '#lib/model/exercise.ts';
import { seedExercises } from '#lib/model/seed/index.ts';
import { db } from './db';

export async function applyExerciseSeed(seed: Exercise[] = seedExercises): Promise<void> {
	await db.transaction('rw', db.exercises, db.seededIds, async () => {
		const seeded = new Set(await db.seededIds.toCollection().primaryKeys());
		const newIds: string[] = [];

		for (const exercise of seed) {
			newIds.push(...(await addUnseenPartsAndReturnTheirIds(exercise, seeded)));
		}

		await db.seededIds.bulkPut(newIds.map((id) => ({ id })));
	});
}

function variationKey(exerciseId: string, variationId: string): string {
	return `${exerciseId}/${variationId}`;
}

async function addUnseenPartsAndReturnTheirIds(
	exercise: Exercise,
	seeded: Set<string>
): Promise<string[]> {
	const newVariations = exercise.variations.filter(
		(variation) => !seeded.has(variationKey(exercise.id, variation.id))
	);
	const newIds = newVariations.map((variation) => variationKey(exercise.id, variation.id));

	if (!seeded.has(exercise.id)) {
		const idTakenByUser = await db.exercises.get(exercise.id);
		if (!idTakenByUser) await db.exercises.add(exercise);
		return [exercise.id, ...newIds];
	}

	if (newVariations.length === 0) return [];

	const stored = await db.exercises.get(exercise.id);
	const deletedByUser = stored === undefined;

	if (!deletedByUser) {
		const missing = newVariations.filter((variation) => !findVariation(stored, variation.id));
		await db.exercises.put({ ...stored, variations: [...stored.variations, ...missing] });
	}

	return newIds;
}
