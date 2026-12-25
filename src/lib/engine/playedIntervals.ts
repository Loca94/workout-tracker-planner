import type { Timeline } from './timeline';

export type PlayedIntervals = {
	completed: number;
	/** Positions in the workout, from 0. */
	skipped: number[];
};

// A hold on each side is one interval.
export function playedIntervals(
	timeline: Timeline,
	elapsedMs: number,
	skippedSegments: readonly number[] = []
): PlayedIntervals {
	const skipped: number[] = [];
	let intervals = 0;
	let leftSideSkipped = false;

	for (const [index, segment] of timeline.segments.entries()) {
		if (segment.kind !== 'work') continue;
		if (segment.endMs > elapsedMs) break;

		const segmentSkipped = skippedSegments.includes(index);
		if (segment.side === 'L') {
			leftSideSkipped = segmentSkipped;
			continue;
		}

		if (segmentSkipped || leftSideSkipped) skipped.push(intervals);
		intervals++;
		leftSideSkipped = false;
	}

	return { completed: intervals - skipped.length, skipped };
}
