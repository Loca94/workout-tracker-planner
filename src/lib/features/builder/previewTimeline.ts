import { buildTimeline } from '#lib/engine/buildTimeline.ts';
import type { Timeline } from '#lib/engine/timeline.ts';
import { enrichWorkout } from '#lib/model/enrichWorkout.ts';
import type { Exercise } from '#lib/model/exercise.ts';
import { workoutSchema } from '#lib/model/workout.ts';
import { workoutFromDraft, type WorkoutDraft } from './workoutDraft';

export type Preview = { ok: true; timeline: Timeline } | { ok: false; problem: string };

/**
 * The draft as it would play, without the get-ready countdown.
 * Undefined while it has no exercises.
 */
export function previewTimeline(draft: WorkoutDraft, exercises: Exercise[]): Preview | undefined {
	if (draft.rows.length === 0) return undefined;

	// The name doesn't change the timeline, and it is often still empty.
	const workout = workoutFromDraft({ ...draft, name: 'Preview' }, { id: 'preview' });

	// The engine only handles valid workouts: a too long hold would overlap the next interval.
	const parsed = workoutSchema.safeParse(workout);
	if (!parsed.success) return { ok: false, problem: parsed.error.issues[0]!.message };

	const result = enrichWorkout(parsed.data, exercises);
	if (!result.ok) return { ok: false, problem: result.problems[0]! };

	return { ok: true, timeline: buildTimeline(result.enriched, { prepSec: 0 }) };
}
