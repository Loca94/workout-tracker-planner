import { workStartMs, type Timeline } from '#lib/engine/timeline.ts';
import { formatClock } from '#lib/format/clock.ts';
import { itemLabel } from '#lib/format/itemLabel.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';

export type PlanRow = {
	time: string;
	label: string;
	firstSegmentIndex: number;
	lastSegmentIndex: number;
};

export type PlanFocus = { index: number; upNext: boolean } | undefined;

export function planRows(enriched: EnrichedWorkout, timeline: Timeline): PlanRow[] {
	const rows: PlanRow[] = [];
	const workStart = workStartMs(timeline);

	for (const [index, segment] of timeline.segments.entries()) {
		if (segment.kind !== 'work' || segment.itemIndex === undefined) continue;

		const isSecondSideOfHold = segment.side === 'R';
		if (isSecondSideOfHold && rows.length > 0) {
			rows[rows.length - 1].lastSegmentIndex = index;
			continue;
		}

		rows.push({
			time: formatClock(segment.startMs - workStart),
			label: itemLabel(enriched.items[segment.itemIndex]),
			firstSegmentIndex: index,
			lastSegmentIndex: index
		});
	}

	return rows;
}

export function planFocus(rows: PlanRow[], segmentIndex: number): PlanFocus {
	for (const [index, row] of rows.entries()) {
		if (segmentIndex < row.firstSegmentIndex) return { index, upNext: true };
		if (segmentIndex <= row.lastSegmentIndex) return { index, upNext: false };
	}
	return undefined;
}
