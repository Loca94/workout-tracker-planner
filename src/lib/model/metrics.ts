import type { Session } from './session';

type PlayedItem = Session['played']['items'][number];

type IntervalsResult = Extract<Session['result'], { kind: 'intervals' }>;

export type ExerciseMetrics = {
	exerciseId: string;
	exerciseName: string;
	reps: number;
	volumeKg: number;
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
export function sessionMetrics({ played, result }: Session): SessionMetrics {
	const doneCounts =
		result.kind === 'rounds'
			? played.items.map(() => result.roundDurationsMs.length)
			: intervalCounts(played.items.length, result);

	const exercises = exerciseMetrics(played.items, doneCounts);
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

// EMOM and Intervals both go through the items in order, one per interval.
function intervalCounts(itemCount: number, result: IntervalsResult): number[] {
	const { completedIntervals, skippedIntervals = [] } = result;
	const playedCount = completedIntervals + skippedIntervals.length;

	const counts: number[] = Array(itemCount).fill(0);
	for (let position = 0; position < playedCount; position++) {
		if (!skippedIntervals.includes(position)) counts[position % itemCount] += 1;
	}
	return counts;
}

function exerciseMetrics(items: PlayedItem[], doneCounts: number[]): ExerciseMetrics[] {
	const byExercise = new Map<string, ExerciseMetrics>();

	for (const [index, item] of items.entries()) {
		if (item.kind !== 'reps') continue;

		const sides = item.perSide ? 2 : 1;
		const reps = item.reps * sides * doneCounts[index];
		const entry = byExercise.get(item.exerciseId) ?? {
			exerciseId: item.exerciseId,
			exerciseName: item.exerciseName,
			reps: 0,
			volumeKg: 0
		};

		entry.reps += reps;
		entry.volumeKg += reps * (item.loadKg ?? 0);
		byExercise.set(item.exerciseId, entry);
	}

	return [...byExercise.values()];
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
