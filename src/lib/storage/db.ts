import { Dexie, type EntityTable } from 'dexie';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';

export class WorkoutPlannerDb extends Dexie {
	exercises!: EntityTable<Exercise, 'id'>;
	workouts!: EntityTable<Workout, 'id'>;
	seededIds!: EntityTable<{ id: string }, 'id'>;

	constructor() {
		super('workout-planner');

		this.version(1).stores({
			exercises: 'id',
			workouts: 'id'
		});
		this.version(2).stores({ seededIds: 'id' });
	}
}

export const db = new WorkoutPlannerDb();
