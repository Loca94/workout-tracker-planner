import { findVariation, type Exercise } from './exercise';
import { exerciseGuide } from './exerciseGuide';
import type { Workout, WorkoutItem } from './workout';

export type EnrichedItem = WorkoutItem & {
	exerciseName: string;
	variationName: string;
	tips?: string[];
};

export type EnrichedWorkout = {
	workout: Workout;
	items: EnrichedItem[];
};

export type EnrichResult =
	{ ok: true; enriched: EnrichedWorkout } | { ok: false; problems: string[] };

/**
 * A workout only stores exercise and variation ids, which a schema can't check on its own.
 * This checks them against the exercise list and attaches the names and tips to show.
 */
export function enrichWorkout(workout: Workout, exercises: Exercise[]): EnrichResult {
	const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
	const items: EnrichedItem[] = [];
	const problems: string[] = [];

	for (const [index, item] of workout.items.entries()) {
		const row = `Row ${index + 1}`;
		const exercise = exercisesById.get(item.exerciseId);

		if (!exercise) {
			problems.push(`${row}: the exercise "${item.exerciseId}" doesn't exist`);
			continue;
		}

		const variation = findVariation(exercise, item.variationId);

		if (!variation) {
			problems.push(`${row}: ${exercise.name} has no variation "${item.variationId}"`);
			continue;
		}

		items.push({
			...item,
			exerciseName: exercise.name,
			variationName: variation.name,
			tips: exerciseGuide(exercise, variation).tips
		});
	}

	if (problems.length > 0) {
		return { ok: false, problems };
	}

	return { ok: true, enriched: { workout, items } };
}
