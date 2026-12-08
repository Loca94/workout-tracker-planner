import type { Exercise } from '#lib/model/exercise.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import { workoutSchema, type Workout } from '#lib/model/workout.ts';
import { db } from './db';
import { byName } from './byName';
import { OK, refused, schemaProblems, type WriteResult } from './writeResult';

export async function listWorkouts(): Promise<Workout[]> {
	return (await db.workouts.toArray()).sort(byName);
}

export function getWorkout(id: string): Promise<Workout | undefined> {
	return db.workouts.get(id);
}

/** Refused if the workout is invalid or points at an exercise or variation that doesn't exist. */
export async function saveWorkout(workout: Workout): Promise<WriteResult> {
	const parsed = workoutSchema.safeParse(workout);

	if (!parsed.success) return schemaProblems(parsed.error);

	const saved = parsed.data;
	const exerciseIds = [...new Set(saved.items.map((item) => item.exerciseId))];

	return db.transaction('rw', db.exercises, db.workouts, async () => {
		const found = await db.exercises.bulkGet(exerciseIds);
		const exercises = found.filter((exercise): exercise is Exercise => exercise !== undefined);
		const enriched = enrichWorkout(saved, exercises);

		if (!enriched.ok) return refused(...enriched.problems);

		await db.workouts.put(saved);
		return OK;
	});
}

export async function deleteWorkout(id: string): Promise<void> {
	await db.workouts.delete(id);
}
