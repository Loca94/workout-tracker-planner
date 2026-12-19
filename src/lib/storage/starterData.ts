import { applyExerciseSeed } from './exerciseSeed';
import { applyWorkoutSeed } from './workoutSeed';

let singleRun: Promise<void> | undefined;

export function applyStarterData(): Promise<void> {
	singleRun ??= Promise.all([applyExerciseSeed(), applyWorkoutSeed()]).then(
		() => undefined,
		(error: unknown) => console.error('Starter data failed', error)
	);

	return singleRun;
}
