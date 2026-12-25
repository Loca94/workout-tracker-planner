import { describe, expect, it } from 'vitest';
import type { PlaybackState } from '#lib/model/playbackState.ts';
import {
	activeMs,
	finish,
	idlePlayback,
	pause,
	playbackPosition,
	resume,
	skipBack,
	skipForward,
	start
} from './playback';
import type { Timeline } from './timeline';

const timeline: Timeline = {
	totalMs: 130_000,
	segments: [
		{ startMs: 0, endMs: 10_000, kind: 'prep' },
		{ startMs: 10_000, endMs: 70_000, kind: 'work', itemIndex: 0 },
		{ startMs: 70_000, endMs: 130_000, kind: 'work', itemIndex: 1 }
	],
	alerts: []
};

const T0 = 1_700_000_000_000;

function startedAt(elapsedMs: number): { state: PlaybackState; now: number } {
	return { state: start(idlePlayback, T0), now: T0 + elapsedMs };
}

function elapsed(state: PlaybackState, now: number): number {
	return playbackPosition(state, timeline, now).elapsedMs;
}

describe('playback', () => {
	it('sits at the start of the workout before it starts', () => {
		expect(playbackPosition(idlePlayback, timeline, T0)).toEqual({
			elapsedMs: 0,
			segmentIndex: 0,
			segmentRemainingMs: 10_000,
			finished: false
		});
	});

	it('follows the clock while running', () => {
		const { state, now } = startedAt(25_000);

		expect(playbackPosition(state, timeline, now)).toEqual({
			elapsedMs: 25_000,
			segmentIndex: 1,
			segmentRemainingMs: 45_000,
			finished: false
		});
	});

	it('keeps the position through a pause and resume', () => {
		const paused = pause(start(idlePlayback, T0), T0 + 20_000);

		expect(elapsed(paused, T0 + 50_000)).toBe(20_000);

		const resumed = resume(paused, T0 + 50_000);

		expect(resumed.pausedTotalMs).toBe(30_000);
		expect(elapsed(resumed, T0 + 55_000)).toBe(25_000);
	});

	it('skips forward to the start of the next segment', () => {
		const { state, now } = startedAt(20_000);

		expect(elapsed(skipForward(state, timeline, now), now)).toBe(70_000);
	});

	it('skips while paused and stays paused', () => {
		const paused = pause(start(idlePlayback, T0), T0 + 20_000);
		const skipped = skipForward(paused, timeline, T0 + 40_000);

		expect(skipped.status).toBe('paused');
		expect(elapsed(skipped, T0 + 90_000)).toBe(70_000);
	});

	it('skipping forward from the last segment reaches the end', () => {
		const { state, now } = startedAt(100_000);

		expect(playbackPosition(skipForward(state, timeline, now), timeline, now)).toMatchObject({
			elapsedMs: 130_000,
			finished: true
		});
	});

	it('skips back to the start of the current segment', () => {
		const { state, now } = startedAt(25_000);

		expect(elapsed(skipBack(state, timeline, now), now)).toBe(10_000);
	});

	it('skips back to the previous segment in the first 2 seconds', () => {
		const { state, now } = startedAt(71_500);

		expect(elapsed(skipBack(state, timeline, now), now)).toBe(10_000);
	});

	it('skips back to 0 from the first segment', () => {
		const { state, now } = startedAt(1_000);

		expect(elapsed(skipBack(state, timeline, now), now)).toBe(0);
	});

	it('stops at the total time and reports finished once the time has run out', () => {
		const { state, now } = startedAt(200_000);

		expect(playbackPosition(state, timeline, now)).toEqual({
			elapsedMs: 130_000,
			segmentIndex: 2,
			segmentRemainingMs: 0,
			finished: true
		});
	});

	it('lands exactly on the target when skipping back after the workout overran', () => {
		const { state, now } = startedAt(200_000);

		expect(elapsed(skipBack(state, timeline, now), now)).toBe(70_000);
	});

	it('freezes the position when finished', () => {
		const finished = finish(start(idlePlayback, T0), timeline, T0 + 40_000);

		expect(finished.status).toBe('finished');
		expect(playbackPosition(finished, timeline, T0 + 90_000)).toMatchObject({
			elapsedMs: 40_000,
			finished: true
		});
	});

	it('finishing while paused keeps the paused position', () => {
		const paused = pause(start(idlePlayback, T0), T0 + 30_000);
		const finished = finish(paused, timeline, T0 + 60_000);

		expect(elapsed(finished, T0 + 90_000)).toBe(30_000);
	});

	it('counts active time without pauses', () => {
		const resumed = resume(pause(start(idlePlayback, T0), T0 + 20_000), T0 + 50_000);
		const finished = finish(resumed, timeline, T0 + 60_000);

		expect(activeMs(idlePlayback, T0)).toBe(0);
		expect(activeMs(resumed, T0 + 55_000)).toBe(25_000);
		expect(activeMs(finished, T0 + 90_000)).toBe(30_000);
	});

	it('does not count skipped time as active time', () => {
		const { state, now } = startedAt(20_000);
		const finished = finish(skipForward(state, timeline, now), timeline, now);

		expect(activeMs(finished, now)).toBe(20_000);
	});

	it('finishes when the time ran out, however late it is noticed', () => {
		const resumed = resume(pause(start(idlePlayback, T0), T0 + 20_000), T0 + 50_000);
		const finished = finish(resumed, timeline, T0 + 7_200_000);

		expect(finished.finishedAt).toBe(T0 + 160_000);
		expect(activeMs(finished, T0 + 7_200_000)).toBe(130_000);
	});

	it('remembers skipped work, not the prep, until you skip back to it', () => {
		const { state, now } = startedAt(1_000);
		const inFirst = skipForward(state, timeline, now);
		const inSecond = skipForward(inFirst, timeline, now);

		expect(inFirst.skippedSegments ?? []).toEqual([]);
		expect(inSecond.skippedSegments).toEqual([1]);
		expect(skipBack(inSecond, timeline, now + 5_000).skippedSegments).toEqual([1]);
		expect(skipBack(inSecond, timeline, now).skippedSegments).toEqual([]);
	});

	it('ignores actions that do not fit the current status', () => {
		const running = start(idlePlayback, T0);
		const finished = finish(running, timeline, T0 + 1_000);

		expect(pause(idlePlayback, T0)).toBe(idlePlayback);
		expect(resume(running, T0)).toBe(running);
		expect(start(running, T0)).toBe(running);
		expect(finish(idlePlayback, timeline, T0)).toBe(idlePlayback);
		expect(skipForward(idlePlayback, timeline, T0)).toBe(idlePlayback);
		expect(skipBack(finished, timeline, T0)).toBe(finished);
		expect(pause(finished, T0)).toBe(finished);
	});
});
