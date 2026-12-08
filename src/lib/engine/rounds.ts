/**
 * Round marks are workout-clock times (`PlaybackPosition.elapsedMs`) of each "Round done" tap,
 * so pauses never make a round longer. The list is all that's stored; the rest is derived.
 */
export type RoundStats = {
	count: number;
	durations?: { lastMs: number; averageMs: number }; // Missing until the first round is done
};

// a second tap before MIN_ROUND_MS is considered a double tap.
const MIN_ROUND_MS = 1_000;

export function addRoundMark(marks: number[], elapsedMs: number): number[] {
	const last = marks.at(-1);
	if (last !== undefined && elapsedMs - last < MIN_ROUND_MS) return marks;

	return [...marks, elapsedMs];
}

export function removeLastRoundMark(marks: number[]): number[] {
	return marks.slice(0, -1);
}

/** The first round is measured from `workStartMs`, the end of the prep. */
export function roundStats(marks: number[], workStartMs: number): RoundStats {
	const count = marks.length;
	if (count === 0) return { count };

	const last = marks[count - 1];
	const previous = count > 1 ? marks[count - 2] : workStartMs;

	return {
		count,
		durations: { lastMs: last - previous, averageMs: (last - workStartMs) / count }
	};
}

/** The time of each full round, in order. The first is measured from `workStartMs`. */
export function roundDurations(marks: number[], workStartMs: number): number[] {
	const durations: number[] = [];
	let previous = workStartMs;

	for (const mark of marks) {
		durations.push(mark - previous);
		previous = mark;
	}
	return durations;
}

/**
 * Indexes of the fastest and slowest rounds; on a tie, the earlier round.
 * Undefined when there is nothing to compare: fewer than two rounds, or all the same time.
 */
export function fastestAndSlowest(
	durations: number[]
): { fastest: number; slowest: number } | undefined {
	let fastest = 0;
	let slowest = 0;

	for (const [index, duration] of durations.entries()) {
		if (duration < durations[fastest]) fastest = index;
		if (duration > durations[slowest]) slowest = index;
	}

	if (fastest === slowest) return undefined;
	return { fastest, slowest };
}
