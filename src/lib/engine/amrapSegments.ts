import type { AmrapConfig } from '#lib/model/workout.ts';
import type { Segment } from './timeline';

export function amrapSegments(config: AmrapConfig): Segment[] {
	return [{ startMs: 0, endMs: config.durationSec * 1000, kind: 'work' }];
}
