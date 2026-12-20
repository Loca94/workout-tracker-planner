import type { Timeline } from './timeline';

// A hold on each side is one interval, done when its right side is. Skipped ones count.
export function completedIntervals(timeline: Timeline, elapsedMs: number): number {
	return timeline.segments.filter(
		(segment) => segment.kind === 'work' && segment.side !== 'L' && segment.endMs <= elapsedMs
	).length;
}
