import type { Session } from './session';
import type { Muscles } from './muscles';
import { setsDone } from './setsDone';

type PlayedItem = Session['played']['items'][number];

export type ExerciseMetrics = {
	exerciseId: string;
	exerciseName: string;
	muscles: Muscles;
	reps: number;
	volumeKg: number;
	/** The heaviest load lifted for at least one set; none for bodyweight. */
	heaviestKg?: number;
};

export type SessionMetrics = {
	totalReps: number;
	volumeKg: number;
	/** AMRAP only: the other modes are paced by the timer. */
	averageRoundMs?: number;
	/** Reps items only, grouped by exercise across its variations, in workout order. */
	exercises: ExerciseMetrics[];
};

/**
 * Per-side reps count both sides. An AMRAP's extra reps count in the total only: the session
 * doesn't record which exercise they were, so their load is unknown.
 */
export function sessionMetrics(session: Session): SessionMetrics {
	const { played, result } = session;
	const exercises = exerciseMetrics(played.items, setsDone(session));
	const metrics: SessionMetrics = {
		totalReps: sum(exercises.map((exercise) => exercise.reps)),
		volumeKg: sum(exercises.map((exercise) => exercise.volumeKg)),
		exercises
	};

	if (result.kind === 'rounds') {
		metrics.totalReps += result.extraReps;
		metrics.averageRoundMs = average(result.roundDurationsMs);
	}

	return metrics;
}

function exerciseMetrics(items: PlayedItem[], sets: number[]): ExerciseMetrics[] {
	const byExercise = new Map<string, ExerciseMetrics>();

	for (const [index, item] of items.entries()) {
		if (item.kind !== 'reps') continue;

		const sides = item.perSide ? 2 : 1;
		const reps = item.reps * sides * sets[index];
		const entry = byExercise.get(item.exerciseId) ?? {
			exerciseId: item.exerciseId,
			exerciseName: item.exerciseName,
			muscles: item.muscles,
			reps: 0,
			volumeKg: 0
		};

		entry.reps += reps;
		entry.volumeKg += reps * (item.loadKg ?? 0);
		if (sets[index] > 0) entry.heaviestKg = heavier(entry.heaviestKg, item.loadKg);
		byExercise.set(item.exerciseId, entry);
	}

	return [...byExercise.values()];
}

export function heavier(first?: number, second?: number): number | undefined {
	if (first === undefined || second === undefined) return first ?? second;
	return Math.max(first, second);
}

function sum(values: number[]): number {
	let total = 0;
	for (const value of values) total += value;
	return total;
}

function average(values: number[]): number | undefined {
	if (values.length === 0) return undefined;
	return sum(values) / values.length;
}
