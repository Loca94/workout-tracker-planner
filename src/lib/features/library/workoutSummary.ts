import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import { formatClock } from '#lib/format/clock.ts';
import { exerciseCountLabel } from '#lib/format/exerciseCountLabel.ts';
import { modeLabel } from '#lib/format/modeLabel.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import type { Workout } from '#lib/model/workout.ts';

export function workoutSummary(workout: Workout, exercises: Exercise[]): string {
	const parts = [modeLabel(workout.mode)];
	const result = enrichWorkout(workout, exercises);

	if (result.ok) {
		const withoutCountdown = { prepSec: 0 };
		parts.push(formatClock(buildTimeline(result.enriched, withoutCountdown).totalMs));
	}

	parts.push(exerciseCountLabel(workout.items.length));
	return parts.join(' · ');
}
