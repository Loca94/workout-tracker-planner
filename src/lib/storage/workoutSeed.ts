import type { Workout } from '#lib/model/workout.ts';
import { seedWorkouts } from '#lib/model/seed/workouts.ts';
import { db } from './db';

export async function applyWorkoutSeed(seed: Workout[] = seedWorkouts): Promise<void> {
	await db.transaction('rw', db.workouts, db.seededIds, async () => {
		const seeded = new Set(await db.seededIds.toCollection().primaryKeys());
		const newWorkouts = seed.filter((workout) => !seeded.has(prefixedSeedId(workout.id)));

		for (const workout of newWorkouts) {
			const idTakenByUser = await db.workouts.get(workout.id);
			if (!idTakenByUser) await db.workouts.add(workout);
		}

		await db.seededIds.bulkPut(newWorkouts.map((workout) => ({ id: prefixedSeedId(workout.id) })));
	});
}

function prefixedSeedId(workoutId: string): string {
	return `workout/${workoutId}`;
}
