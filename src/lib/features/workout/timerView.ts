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
import { sideLabel } from '#lib/format/sideLabel.ts';
import { workLabel } from '#lib/format/workLabel.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';

const SWITCH_SIDE_SHOWN_MS = 2_000;

export type TimerView = {
	kind: SegmentKind;
	heading: string;
	clock: string;
	clockLabel: 'Time left' | 'Time elapsed';
	current?: string;
	next?: string;
	side?: string;
	tips?: string[];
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
	const elapsedInSegmentMs = segmentMs - position.segmentRemainingMs;
	const countsUp = enriched.workout.mode === 'amrap' && segment.kind === 'work';

	return {
		kind: segment.kind,
		heading: heading(enriched, timeline, position.segmentIndex),
		clock: countsUp
			? formatWholeSecondsPassed(elapsedInSegmentMs)
			: formatClock(position.segmentRemainingMs),
		clockLabel: countsUp ? 'Time elapsed' : 'Time left',
		current: current(enriched, segment),
		next: nextWork ? itemLabelAt(enriched, nextWork) : undefined,
		side: side(segment, elapsedInSegmentMs),
		tips: holdTips(enriched, segment),
		roundItems: enriched.workout.mode === 'amrap' ? enriched.items.map(itemLabel) : undefined,
		segmentProgress: 1 - position.segmentRemainingMs / segmentMs,
		workoutProgress: position.elapsedMs / timeline.totalMs
	};
}

function formatWholeSecondsPassed(ms: number): string {
	return formatClock(Math.floor(ms / 1000) * 1000);
}

function heading(enriched: EnrichedWorkout, timeline: Timeline, segmentIndex: number): string {
	const { workout } = enriched;
	const segment = timeline.segments[segmentIndex];
	if (workout.mode === 'intervals' && segment.kind === 'work') {
		return workBlockHeading(timeline, segmentIndex);
	}
	if (segment.kind === 'prep' || workout.mode !== 'emom') return segmentKindLabel(segment.kind);

	const intervalMs = workout.config.intervalSec * 1000;
	const interval = Math.floor((segment.startMs - workStartMs(timeline)) / intervalMs) + 1;

	return emomLabel(interval, workout.config.intervals, workout.config.intervalSec);
}

function isNewWorkBlock(segment: Segment): boolean {
	const isSecondSideOfHold = segment.side === 'R';
	return segment.kind === 'work' && !isSecondSideOfHold;
}

function workBlockHeading(timeline: Timeline, segmentIndex: number): string {
	let block = 0;
	let blocks = 0;
	for (const [index, segment] of timeline.segments.entries()) {
		if (!isNewWorkBlock(segment)) continue;
		blocks++;
		if (index <= segmentIndex) block++;
	}
	return workLabel(block, blocks);
}

function side(segment: Segment, elapsedInSegmentMs: number): string | undefined {
	if (segment.side === undefined) return undefined;
	const switching = segment.side === 'R' && elapsedInSegmentMs < SWITCH_SIDE_SHOWN_MS;
	return sideLabel(segment.side, switching);
}

function holdTips(enriched: EnrichedWorkout, segment: Segment): string[] | undefined {
	if (segment.kind !== 'work' || segment.itemIndex === undefined) return undefined;
	const item = enriched.items[segment.itemIndex];
	if (item.kind !== 'hold' || !item.tips?.length) return undefined;
	return item.tips;
}

function current(enriched: EnrichedWorkout, segment: Segment): string | undefined {
	if (segment.kind !== 'work') return undefined;
	return itemLabelAt(enriched, segment);
}

function nextWorkSegment(timeline: Timeline, afterIndex: number): Segment | undefined {
	for (const segment of timeline.segments.slice(afterIndex + 1)) {
		if (isNewWorkBlock(segment) && segment.itemIndex !== undefined) return segment;
	}
	return undefined;
}

function itemLabelAt(enriched: EnrichedWorkout, segment: Segment): string | undefined {
	if (segment.itemIndex === undefined) return undefined;
	return itemLabel(enriched.items[segment.itemIndex]);
}
