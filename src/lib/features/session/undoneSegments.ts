import type { Segment, Timeline } from '#lib/engine/timeline.ts';
import type { Session } from '#lib/model/session.ts';

/** The work the session left out: skipped, or still to come when it ended. */
export function undoneSegments(result: Session['result'], timeline: Timeline): Set<Segment> {
	const undone = new Set<Segment>();
	if (result.kind === 'rounds') return undone;

	const skipped = result.skippedIntervals ?? [];
	const played = result.completedIntervals + skipped.length;
	let interval = 0;

	for (const segment of timeline.segments) {
		if (segment.kind !== 'work') continue;
		if (interval >= played || skipped.includes(interval)) undone.add(segment);
		// A hold on each side is one interval.
		if (segment.side !== 'L') interval++;
	}

	return undone;
}
