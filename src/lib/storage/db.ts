import { Dexie, type EntityTable } from 'dexie';
import type { ActiveSession } from '#lib/model/activeSession.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';

export class WorkoutPlannerDb extends Dexie {
	exercises!: EntityTable<Exercise, 'id'>;
	workouts!: EntityTable<Workout, 'id'>;
	seededIds!: EntityTable<{ id: string }, 'id'>;
	activeSession!: EntityTable<ActiveSession & { id: string }, 'id'>;

	constructor() {
		super('workout-planner');

		this.version(1).stores({
			exercises: 'id',
			workouts: 'id'
		});
		this.version(2).stores({ seededIds: 'id' });
		this.version(3).stores({ activeSession: 'id' });
	}
}

export const db = new WorkoutPlannerDb();
