import { heavier, sessionMetrics, type ExerciseMetrics } from '#lib/model/metrics.ts';
import type { Session } from '#lib/model/session.ts';
import { recentSessions } from './recentSessions';

const MAX_EXERCISES = 10;

/** The recent weeks' exercises with the most volume, then the most reps (bodyweight has no volume). */
export function topExercises(sessions: Session[], today: Date): ExerciseMetrics[] {
	const newestFirst = recentSessions(sessions, today).toSorted(
		(first, second) => second.startedAt - first.startedAt
	);
	const totals = new Map<string, ExerciseMetrics>();

	for (const session of newestFirst) {
		for (const exercise of sessionMetrics(session).exercises) {
			const total = totals.get(exercise.exerciseId);
			if (total) {
				total.reps += exercise.reps;
				total.volumeKg += exercise.volumeKg;
				total.heaviestKg = heavier(total.heaviestKg, exercise.heaviestKg);
			} else {
				// The newest session comes first, so a renamed exercise shows its latest name.
				totals.set(exercise.exerciseId, { ...exercise });
			}
		}
	}

	return [...totals.values()]
		.filter((exercise) => exercise.reps > 0)
		.sort((first, second) => second.volumeKg - first.volumeKg || second.reps - first.reps)
		.slice(0, MAX_EXERCISES);
}
