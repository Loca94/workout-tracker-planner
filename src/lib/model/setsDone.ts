import type { Session } from './session';

type IntervalsResult = Extract<Session['result'], { kind: 'intervals' }>;

/** How many times each played item was done, in the order of `played.items`. */
export function setsDone({ played, result }: Session): number[] {
	if (result.kind === 'rounds') return played.items.map(() => result.roundDurationsMs.length);
	return intervalCounts(played.items.length, result);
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
