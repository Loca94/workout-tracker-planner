export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'finished';

export type PlaybackState = {
	status: PlaybackStatus;
	startedAt?: number;
	pausedAt?: number;
	finishedAt?: number;
	pausedTotalMs: number;
	skipOffsetMs: number;
	/** Work segments left with Skip forward, by index in the timeline. */
	skippedSegments?: number[];
};
