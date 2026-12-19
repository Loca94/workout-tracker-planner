import type { EnrichedItem } from '#lib/model/enrichWorkout.ts';
import type { EmomConfig } from '#lib/model/workout.ts';
import { holdSegments } from './holdSegments';
import type { Segment } from './timeline';

export function emomSegments(config: EmomConfig, items: EnrichedItem[]): Segment[] {
	const intervalMs = config.intervalSec * 1000;
	const segments: Segment[] = [];

	for (let i = 0; i < config.intervals; i++) {
		const itemIndex = i % items.length;
		const item = items[itemIndex];
		const startMs = i * intervalMs;
		const endMs = startMs + intervalMs;

		if (item.kind === 'reps') {
			segments.push({ startMs, endMs, kind: 'work', itemIndex });
			continue;
		}

		const holds = holdSegments(item, itemIndex, startMs);
		segments.push(...holds);

		const holdEndMs = holds[holds.length - 1].endMs;
		if (holdEndMs < endMs) {
			segments.push({ startMs: holdEndMs, endMs, kind: 'rest' });
		}
	}

	return segments;
}
