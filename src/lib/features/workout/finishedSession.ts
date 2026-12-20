import { activeMs, playbackPosition } from '#lib/engine/playback.ts';
import { roundDurations } from '#lib/engine/rounds.ts';
import { workStartMs, type Timeline } from '#lib/engine/timeline.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
import type { PlaybackState } from '#lib/model/playbackState.ts';
import type { Session } from '#lib/model/session.ts';

export type FinishedWorkout = {
	enriched: EnrichedWorkout;
	timeline: Timeline;
	playback: PlaybackState;
	roundMarksMs: number[];
	extraReps: number;
};

export function finishedSession(id: string, finished: FinishedWorkout): Session {
	const { enriched, timeline, playback, roundMarksMs, extraReps } = finished;
	const endedAt = playback.finishedAt!;
	const { elapsedMs } = playbackPosition(playback, timeline, endedAt);

	return {
		id,
		played: enriched,
		startedAt: playback.startedAt!,
		endedAt,
		activeMs: activeMs(playback, endedAt),
		status: elapsedMs >= timeline.totalMs ? 'completed' : 'abandoned',
		result:
			enriched.workout.mode === 'amrap'
				? {
						kind: 'rounds',
						roundDurationsMs: roundDurations(roundMarksMs, workStartMs(timeline)),
						extraReps
					}
				: { kind: 'intervals', completedIntervals: completedIntervals(timeline, elapsedMs) }
	};
}

// A hold on each side is one interval, done when its right side is. Skipped ones count.
function completedIntervals(timeline: Timeline, elapsedMs: number): number {
	return timeline.segments.filter(
		(segment) => segment.kind === 'work' && segment.side !== 'L' && segment.endMs <= elapsedMs
	).length;
}
