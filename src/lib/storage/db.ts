import { Dexie, type EntityTable } from 'dexie';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';

/** The local database (IndexedDB). Only the repositories in this folder use it. */
export class WorkoutPlannerDb extends Dexie {
	exercises!: EntityTable<Exercise, 'id'>;
	workouts!: EntityTable<Workout, 'id'>;
	/** Every seed exercise ("halo") and variation ("halo/squat-halo") ever added. */
	seededIds!: EntityTable<{ id: string }, 'id'>;

	constructor() {
		super('workout-planner');

		// Variations live inside their exercise record.
		this.version(1).stores({
			exercises: 'id',
			workouts: 'id'
		});
		this.version(2).stores({ seededIds: 'id' });
	}
}

export const db = new WorkoutPlannerDb();
