import type { PlaybackStatus } from '#lib/model/playbackState.ts';

export type ShortcutAction =
	| 'start'
	| 'markRound'
	| 'pause'
	| 'resume'
	| 'undoRound'
	| 'skipBack'
	| 'skipForward'
	| 'toggleMute'
	| 'toggleFullscreen'
	| 'showShortcuts';

export type Controls = {
	status: PlaybackStatus;
	countingRounds: boolean;
	canSkipBack: boolean;
	canSkipForward: boolean;
};

export function shortcutAction(key: string, controls: Controls): ShortcutAction | undefined {
	if (key === '?') return 'showShortcuts';

	const letter = key.toLowerCase();
	if (letter === 'f') return 'toggleFullscreen';

	const { status } = controls;
	if (key === ' ') return mainAction(controls);
	if (status !== 'running' && status !== 'paused') return undefined;

	if (letter === 'p') return status === 'running' ? 'pause' : 'resume';
	if (letter === 'm') return 'toggleMute';
	if (letter === 'z' && controls.countingRounds) return 'undoRound';
	if (key === 'ArrowLeft' && controls.canSkipBack) return 'skipBack';
	if (key === 'ArrowRight' && controls.canSkipForward) return 'skipForward';
	return undefined;
}

function mainAction({ status, countingRounds }: Controls): ShortcutAction | undefined {
	if (status === 'idle') return 'start';
	if (status === 'paused') return 'resume';
	if (status !== 'running') return undefined;
	return countingRounds ? 'markRound' : 'pause';
}
