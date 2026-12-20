export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'finished';

export type PlaybackState = {
	status: PlaybackStatus;
	startedAt?: number;
	pausedAt?: number;
	finishedAt?: number;
	pausedTotalMs: number;
	skipOffsetMs: number;
};
