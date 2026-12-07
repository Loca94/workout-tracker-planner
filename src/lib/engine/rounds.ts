/**
 * Round marks are workout-clock times (`PlaybackPosition.elapsedMs`) of each "Round done" tap,
 * so pauses never make a round longer. The list is all that's stored; the rest is derived.
 */
export type RoundStats = {
	count: number;
	splits?: { lastMs: number; averageMs: number }; // Missing until the first round is done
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
		splits: { lastMs: last - previous, averageMs: (last - workStartMs) / count }
	};
}
