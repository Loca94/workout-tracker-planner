import { activeMs, playbackPosition } from '#lib/engine/playback.ts';
import { playedIntervals } from '#lib/engine/playedIntervals.ts';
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
};

export function finishedSession(id: string, finished: FinishedWorkout): Session {
	const { enriched, timeline, playback, roundMarksMs } = finished;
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
						extraReps: 0
					}
				: intervalsResult(timeline, elapsedMs, playback.skippedSegments)
	};
}

function intervalsResult(
	timeline: Timeline,
	elapsedMs: number,
	skippedSegments?: number[]
): Session['result'] {
	const { completed, skipped } = playedIntervals(timeline, elapsedMs, skippedSegments);

	return {
		kind: 'intervals',
		completedIntervals: completed,
		...(skipped.length > 0 && { skippedIntervals: skipped })
	};
}
