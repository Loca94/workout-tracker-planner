import { segmentAt, type Timeline } from './timeline';

export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'finished';

/**
 * Times are wall-clock milliseconds (Date.now()), so a saved state survives a reload.
 * The position is never stored: it is worked out from these timestamps and the current time.
 */
export type PlaybackState = {
	status: PlaybackStatus;
	startedAt?: number;
	pausedAt?: number;
	finishedAt?: number;
	pausedTotalMs: number;
	offsetMs: number;
};

export type PlaybackPosition = {
	elapsedMs: number;
	segmentIndex: number;
	segmentRemainingMs: number;
	finished: boolean;
};

const SKIP_BACK_GRACE_MS = 2_000;

export const idlePlayback: PlaybackState = { status: 'idle', pausedTotalMs: 0, offsetMs: 0 };

export function start(state: PlaybackState, now: number): PlaybackState {
	if (state.status !== 'idle') return state;
	return { ...state, status: 'running', startedAt: now };
}

export function pause(state: PlaybackState, now: number): PlaybackState {
	if (state.status !== 'running') return state;
	return { ...state, status: 'paused', pausedAt: now };
}

export function resume(state: PlaybackState, now: number): PlaybackState {
	if (state.status !== 'paused' || state.pausedAt === undefined) return state;
	return {
		...state,
		status: 'running',
		pausedAt: undefined,
		pausedTotalMs: state.pausedTotalMs + (now - state.pausedAt)
	};
}

export function finish(state: PlaybackState, now: number): PlaybackState {
	if (state.status !== 'running' && state.status !== 'paused') return state;
	return { ...resume(state, now), status: 'finished', finishedAt: now };
}

/** Jumps to the end of the current segment, which is the start of the next one. */
export function skipForward(state: PlaybackState, timeline: Timeline, now: number): PlaybackState {
	if (!canSkip(state)) return state;

	const { segmentIndex } = playbackPosition(state, timeline, now);
	return jumpTo(state, now, timeline.segments[segmentIndex].endMs);
}

/** Jumps to the start of the current segment, or of the previous one in the first 2 seconds. */
export function skipBack(state: PlaybackState, timeline: Timeline, now: number): PlaybackState {
	if (!canSkip(state)) return state;

	const { segmentIndex, elapsedInSegmentMs } = segmentAt(timeline, elapsedMs(state, timeline, now));
	const targetIndex =
		elapsedInSegmentMs < SKIP_BACK_GRACE_MS && segmentIndex > 0 ? segmentIndex - 1 : segmentIndex;

	return jumpTo(state, now, timeline.segments[targetIndex].startMs);
}

/** Time actually trained: wall-clock time since start, minus pauses. Skips don't count. */
export function activeMs(state: PlaybackState, now: number): number {
	if (state.startedAt === undefined) return 0;

	const clock = state.finishedAt ?? state.pausedAt ?? now;
	return clock - state.startedAt - state.pausedTotalMs;
}

export function playbackPosition(
	state: PlaybackState,
	timeline: Timeline,
	now: number
): PlaybackPosition {
	const elapsed = elapsedMs(state, timeline, now);
	const { segmentIndex, elapsedInSegmentMs } = segmentAt(timeline, elapsed);
	const segment = timeline.segments[segmentIndex];

	return {
		elapsedMs: elapsed,
		segmentIndex,
		segmentRemainingMs: segment.endMs - segment.startMs - elapsedInSegmentMs,
		finished: state.status === 'finished' || elapsed >= timeline.totalMs
	};
}

function elapsedMs(state: PlaybackState, timeline: Timeline, now: number): number {
	return Math.min(Math.max(rawElapsedMs(state, now), 0), timeline.totalMs);
}

/** Not clamped, so a jump lands exactly on its target even after the workout overran. */
function rawElapsedMs(state: PlaybackState, now: number): number {
	if (state.startedAt === undefined) return 0;

	const clock = state.finishedAt ?? state.pausedAt ?? now;
	return clock - state.startedAt - state.pausedTotalMs + state.offsetMs;
}

function jumpTo(state: PlaybackState, now: number, targetMs: number): PlaybackState {
	return { ...state, offsetMs: state.offsetMs + targetMs - rawElapsedMs(state, now) };
}

function canSkip(state: PlaybackState): boolean {
	return state.status === 'running' || state.status === 'paused';
}
