import type { PlaybackState } from '#lib/model/playbackState.ts';
import { segmentAt, type Timeline } from './timeline';

export type PlaybackPosition = {
	elapsedMs: number;
	segmentIndex: number;
	segmentRemainingMs: number;
	finished: boolean;
};

const SKIP_TO_PREVIOUS_WITHIN_MS = 2_000;

export const idlePlayback: PlaybackState = { status: 'idle', pausedTotalMs: 0, skipOffsetMs: 0 };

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

export function finish(state: PlaybackState, timeline: Timeline, now: number): PlaybackState {
	if (state.status !== 'running' && state.status !== 'paused') return state;

	// A locked phone notices the end only when it wakes up: the workout finished back then, not now.
	const overrunMs = Math.max(0, unclampedElapsedMs(state, now) - timeline.totalMs);
	return { ...resume(state, now), status: 'finished', finishedAt: now - overrunMs };
}

export function skipForward(state: PlaybackState, timeline: Timeline, now: number): PlaybackState {
	if (!canSkip(state)) return state;

	const { segmentIndex, finished } = playbackPosition(state, timeline, now);
	const segment = timeline.segments[segmentIndex];
	const jumped = jumpTo(state, now, segment.endMs);
	if (finished || segment.kind !== 'work') return jumped;

	return { ...jumped, skippedSegments: [...(state.skippedSegments ?? []), segmentIndex] };
}

export function skipBack(state: PlaybackState, timeline: Timeline, now: number): PlaybackState {
	if (!canSkip(state)) return state;

	const { segmentIndex, elapsedInSegmentMs } = segmentAt(timeline, elapsedMs(state, timeline, now));
	const targetIndex =
		elapsedInSegmentMs < SKIP_TO_PREVIOUS_WITHIN_MS && segmentIndex > 0
			? segmentIndex - 1
			: segmentIndex;

	return {
		...jumpTo(state, now, timeline.segments[targetIndex].startMs),
		skippedSegments: state.skippedSegments?.filter((index) => index !== targetIndex)
	};
}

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
	return Math.min(Math.max(unclampedElapsedMs(state, now), 0), timeline.totalMs);
}

function unclampedElapsedMs(state: PlaybackState, now: number): number {
	if (state.startedAt === undefined) return 0;

	const clock = state.finishedAt ?? state.pausedAt ?? now;
	return clock - state.startedAt - state.pausedTotalMs + state.skipOffsetMs;
}

function jumpTo(state: PlaybackState, now: number, targetMs: number): PlaybackState {
	const skipOffsetMs = state.skipOffsetMs + targetMs - unclampedElapsedMs(state, now);
	return { ...state, skipOffsetMs };
}

function canSkip(state: PlaybackState): boolean {
	return state.status === 'running' || state.status === 'paused';
}
