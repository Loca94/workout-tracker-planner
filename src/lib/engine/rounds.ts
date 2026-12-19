export type RoundStats = {
	count: number;
	durations?: { lastMs: number; averageMs: number };
};

const DOUBLE_TAP_WINDOW_MS = 1_000;

export function addRoundMark(marks: number[], elapsedMs: number): number[] {
	const last = marks.at(-1);
	if (last !== undefined && elapsedMs - last < DOUBLE_TAP_WINDOW_MS) return marks;

	return [...marks, elapsedMs];
}

export function removeLastRoundMark(marks: number[]): number[] {
	return marks.slice(0, -1);
}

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

export function roundDurations(marks: number[], workStartMs: number): number[] {
	const durations: number[] = [];
	let previous = workStartMs;

	for (const mark of marks) {
		durations.push(mark - previous);
		previous = mark;
	}
	return durations;
}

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
