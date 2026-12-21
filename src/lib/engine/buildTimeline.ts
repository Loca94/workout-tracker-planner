import type { AlertType } from '#lib/model/alertType.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
import { DEFAULT_SETTINGS } from '#lib/model/settings.ts';
import { buildAlerts } from './alerts';
import { amrapSegments } from './amrapSegments';
import { emomSegments } from './emomSegments';
import { intervalSegments } from './intervalSegments';
import type { Segment, Timeline } from './timeline';

export type TimelineOptions = {
	prepSec?: number;
	disabledAlerts?: readonly AlertType[];
};

export function buildTimeline(enriched: EnrichedWorkout, options: TimelineOptions = {}): Timeline {
	const prepMs = (options.prepSec ?? DEFAULT_SETTINGS.prepSec) * 1000;
	const segments: Segment[] = [];

	if (prepMs > 0) {
		segments.push({ startMs: 0, endMs: prepMs, kind: 'prep' });
	}

	for (const segment of modeSegments(enriched)) {
		segments.push({ ...segment, startMs: segment.startMs + prepMs, endMs: segment.endMs + prepMs });
	}

	const disabled = options.disabledAlerts ?? [];

	return {
		totalMs: segments[segments.length - 1].endMs,
		segments,
		alerts: buildAlerts(segments).filter((alert) => !disabled.includes(alert.type))
	};
}

function modeSegments({ workout, items }: EnrichedWorkout): Segment[] {
	switch (workout.mode) {
		case 'emom':
			return emomSegments(workout.config, items);
		case 'amrap':
			return amrapSegments(workout.config);
		case 'intervals':
			return intervalSegments(workout.config, items);
	}
}
