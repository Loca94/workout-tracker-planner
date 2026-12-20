import type { EnrichedWorkout } from './enrichWorkout';
import type { PlaybackState } from './playbackState';

/** A workout in progress, kept so it survives a reload. */
export type ActiveSession = {
	/** The workout as it was started: later edits don't change what you resume. */
	enriched: EnrichedWorkout;
	playback: PlaybackState;
	roundMarksMs: number[];
	savedAt: number;
};

const EXPIRES_AFTER_MS = 6 * 60 * 60 * 1000;

export function isExpired(session: ActiveSession, now: number): boolean {
	return now - session.savedAt > EXPIRES_AFTER_MS;
}
