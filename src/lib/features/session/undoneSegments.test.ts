import { describe, expect, it } from 'vitest';
import type { Segment, Timeline } from '#lib/engine/timeline.ts';
import { undoneSegments } from './undoneSegments';

function timelineOf(...parts: Pick<Segment, 'kind' | 'side'>[]): Timeline {
	const segments = parts.map((part, index) => ({ ...part, startMs: index, endMs: index + 1 }));
	return { totalMs: segments.length, segments, alerts: [] };
}

describe('undoneSegments', () => {
	it('returns the skipped intervals and the ones after the end', () => {
		const timeline = timelineOf(
			{ kind: 'work' },
			{ kind: 'rest' },
			{ kind: 'work' },
			{ kind: 'rest' },
			{ kind: 'work' },
			{ kind: 'work' }
		);

		const undone = undoneSegments(
			{ kind: 'intervals', completedIntervals: 2, skippedIntervals: [1] },
			timeline
		);

		expect([...undone]).toEqual([timeline.segments[2], timeline.segments[5]]);
	});

	it('counts the two sides of a hold as one interval', () => {
		const timeline = timelineOf(
			{ kind: 'work', side: 'L' },
			{ kind: 'work', side: 'R' },
			{ kind: 'work', side: 'L' },
			{ kind: 'work', side: 'R' }
		);

		const undone = undoneSegments({ kind: 'intervals', completedIntervals: 1 }, timeline);

		expect([...undone]).toEqual(timeline.segments.slice(2));
	});
});
