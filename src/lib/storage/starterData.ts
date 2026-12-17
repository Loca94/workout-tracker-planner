import { applyExerciseSeed } from './exerciseSeed';
import { applyWorkoutSeed } from './workoutSeed';

let applying: Promise<void> | undefined;

/**
 * Adds the starter exercises and workouts, once per page load: every caller gets the same run.
 * A page that reads the database before rendering awaits it, so a first visit finds the starters.
 * It never rejects: a failure is logged, and the app goes on with what the database already holds.
 */
export function applyStarterData(): Promise<void> {
	applying ??= Promise.all([applyExerciseSeed(), applyWorkoutSeed()]).then(
		() => undefined,
		(error: unknown) => console.error('Starter data failed', error)
	);

	return applying;
}
