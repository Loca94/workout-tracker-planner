import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { formatClock } from '#lib/format/clock.ts';
import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
import { modeLabel } from '#lib/format/modeLabel.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import type { Workout } from '#lib/model/workout.ts';

/** "EMOM · 09:00 · 3 exercises". The duration leaves out the countdown before the start. */
export function workoutSummary(workout: Workout, exercises: Exercise[]): string {
	const parts = [modeLabel(workout.mode)];
	const result = enrichWorkout(workout, exercises);

	if (result.ok) {
		parts.push(formatClock(buildTimeline(result.enriched, { prepSec: 0 }).totalMs));
	}

	parts.push(exerciseCountLabel(workout.items.length));
	return parts.join(' · ');
}
