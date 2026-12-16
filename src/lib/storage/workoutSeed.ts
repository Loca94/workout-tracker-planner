import type { Workout } from '#lib/model/workout.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { db } from './db';

/**
 * Adds the seed workouts this database has never seen, with the exercise seed's rules:
 * your edits are never overwritten, and what you deleted doesn't come back.
 */
export async function applyWorkoutSeed(seed: Workout[] = seedWorkouts): Promise<void> {
	await db.transaction('rw', db.workouts, db.seededIds, async () => {
		const seeded = new Set(await db.seededIds.toCollection().primaryKeys());
		const newWorkouts = seed.filter((workout) => !seeded.has(seedKey(workout.id)));

		for (const workout of newWorkouts) {
			const stored = await db.workouts.get(workout.id);
			// One of yours that already has this id is kept as it is.
			if (!stored) await db.workouts.add(workout);
		}

		await db.seededIds.bulkPut(newWorkouts.map((workout) => ({ id: seedKey(workout.id) })));
	});
}

// Exercise ids are stored bare, so workout ids get a prefix to keep the two apart.
function seedKey(workoutId: string): string {
	return `workout/${workoutId}`;
}
