import { Dexie, type EntityTable } from 'dexie';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';

/** The local database (IndexedDB). Only the repositories in this folder use it. */
export class WorkoutPlannerDb extends Dexie {
	exercises!: EntityTable<Exercise, 'id'>;
	workouts!: EntityTable<Workout, 'id'>;

	constructor() {
		super('workout-planner');

		// Variations live inside their exercise record.
		this.version(1).stores({
			exercises: 'id',
			workouts: 'id'
		});
	}
}

export const db = new WorkoutPlannerDb();
