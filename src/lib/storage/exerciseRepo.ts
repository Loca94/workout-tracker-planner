import { exerciseSchema, findVariation, type Exercise } from '#lib/model/exercise.ts';
import type { WorkoutItem } from '#lib/model/workout.ts';
import { db } from './db';
import { byName } from './byName';
import { askToKeepStorage } from './persistentStorage';
import { OK, refused, schemaProblems, type WriteResult } from './writeResult';

export async function listExercises(): Promise<Exercise[]> {
	return (await db.exercises.toArray()).sort(byName);
}

export function getExercise(id: string): Promise<Exercise | undefined> {
	return db.exercises.get(id);
}

export async function saveExercise(exercise: Exercise): Promise<WriteResult> {
	const parsed = exerciseSchema.safeParse(exercise);

	if (!parsed.success) return schemaProblems(parsed.error);

	const saved = parsed.data;
	const variationIds = new Set(saved.variations.map((variation) => variation.id));

	const result = await db.transaction('rw', db.exercises, db.workouts, async () => {
		const stored = await db.exercises.get(saved.id);
		const workouts = (await db.workouts.toArray()).sort(byName);
		const problems: string[] = [];

		for (const workout of workouts) {
			const missing = workout.items.find(
				(item) => item.exerciseId === saved.id && !variationIds.has(item.variationId)
			);

			if (missing) {
				const name = stored && findVariation(stored, missing.variationId)?.name;
				problems.push(`${workout.name} uses ${name ?? missing.variationId}`);
			}
		}

		if (problems.length > 0) return refused(...problems);

		await db.exercises.put(saved);
		return OK;
	});

	if (result.ok) askToKeepStorage();
	return result;
}

export async function deleteExercise(id: string): Promise<WriteResult> {
	return db.transaction('rw', db.exercises, db.workouts, async () => {
		const exercise = await db.exercises.get(id);

		if (!exercise) return OK;

		const names = await workoutsUsingExercise(id);

		if (names.length > 0) return refused(`${exercise.name} is used by: ${names.join(', ')}`);

		await db.exercises.delete(id);
		return OK;
	});
}

export function workoutsUsingExercise(id: string): Promise<string[]> {
	return workoutNamesWhere((item) => item.exerciseId === id);
}

export function workoutsUsingVariation(exerciseId: string, variationId: string): Promise<string[]> {
	return workoutNamesWhere(
		(item) => item.exerciseId === exerciseId && item.variationId === variationId
	);
}

async function workoutNamesWhere(uses: (item: WorkoutItem) => boolean): Promise<string[]> {
	const usedBy = await db.workouts.filter((workout) => workout.items.some(uses)).toArray();

	return usedBy.sort(byName).map((workout) => workout.name);
}
