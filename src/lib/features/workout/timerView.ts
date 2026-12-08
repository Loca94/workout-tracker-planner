import type { PlaybackPosition } from '#lib/engine/playback.ts';
import {
	workStartMs,
	type Segment,
	type SegmentKind,
	type Timeline
} from '#lib/engine/timeline.ts';
import { formatClock } from '#lib/format/clock.ts';
import { emomLabel } from '#lib/format/emomLabel.ts';
import { itemLabel } from '#lib/format/itemLabel.ts';
import { segmentKindLabel } from '#lib/format/segmentKindLabel.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';

export type TimerView = {
	kind: SegmentKind;
	heading: string;
	clock: string;
	current?: string;
	next?: string;
	/** An AMRAP's work is one long segment, so the screen lists the whole round instead. */
	roundItems?: string[];
	segmentProgress: number;
	workoutProgress: number;
};

export function timerView(
	enriched: EnrichedWorkout,
	timeline: Timeline,
	position: PlaybackPosition
): TimerView {
	const segment = timeline.segments[position.segmentIndex];
	const segmentMs = segment.endMs - segment.startMs;
	const nextWork = nextWorkSegment(timeline, position.segmentIndex);

	return {
		kind: segment.kind,
		heading: heading(enriched, timeline, segment),
		clock: formatClock(position.segmentRemainingMs),
		current: current(enriched, segment),
		next: nextWork ? itemLabelAt(enriched, nextWork) : undefined,
		roundItems: enriched.workout.mode === 'amrap' ? enriched.items.map(itemLabel) : undefined,
		segmentProgress: 1 - position.segmentRemainingMs / segmentMs,
		workoutProgress: position.elapsedMs / timeline.totalMs
	};
}

function heading(enriched: EnrichedWorkout, timeline: Timeline, segment: Segment): string {
	const { workout } = enriched;
	if (segment.kind === 'prep' || workout.mode !== 'emom') return segmentKindLabel(segment.kind);

	const intervalMs = workout.config.intervalSec * 1000;
	const interval = Math.floor((segment.startMs - workStartMs(timeline)) / intervalMs) + 1;

	return emomLabel(interval, workout.config.intervals, workout.config.intervalSec);
}

function current(enriched: EnrichedWorkout, segment: Segment): string | undefined {
	if (segment.kind === 'rest') return segmentKindLabel('rest');
	if (segment.itemIndex === undefined) return undefined;

	return itemLabelAt(enriched, segment);
}

function nextWorkSegment(timeline: Timeline, afterIndex: number): Segment | undefined {
	for (const segment of timeline.segments.slice(afterIndex + 1)) {
		if (segment.kind === 'work' && segment.itemIndex !== undefined) return segment;
	}
	return undefined;
}

function itemLabelAt(enriched: EnrichedWorkout, segment: Segment): string | undefined {
	if (segment.itemIndex === undefined) return undefined;
	return itemLabel(enriched.items[segment.itemIndex]);
}
