import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import type { Timeline } from '#lib/engine/timeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import type { Workout } from '#lib/model/workout.ts';

/** Without the get-ready countdown; undefined when an exercise is missing from the library. */
export function workoutTimeline(workout: Workout, exercises: Exercise[]): Timeline | undefined {
	const result = enrichWorkout(workout, exercises);
	return result.ok ? buildTimeline(result.enriched, { prepSec: 0 }) : undefined;
}
