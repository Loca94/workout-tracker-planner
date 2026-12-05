import {
	finish,
	idlePlayback,
	pause,
	playbackPosition,
	resume,
	skipBack,
	skipForward,
	start,
	type PlaybackPosition,
	type PlaybackState
} from '#lib/engine/playback.ts';
import type { Timeline } from '#lib/engine/timeline.ts';

type Transition = (state: PlaybackState, now: number) => PlaybackState;

export class Session {
	readonly timeline: Timeline;
	playback: PlaybackState = $state(idlePlayback);
	now: number = $state(Date.now());
	readonly position: PlaybackPosition;

	private frame: number | undefined;

	constructor(timeline: Timeline) {
		this.timeline = timeline;
		this.position = $derived(playbackPosition(this.playback, this.timeline, this.now));
	}

	start(): void {
		this.apply(start);
	}

	pause(): void {
		this.apply(pause);
	}

	resume(): void {
		this.apply(resume);
	}

	finish(): void {
		this.apply(finish);
	}

	skipForward(): void {
		this.apply((state, now) => skipForward(state, this.timeline, now));
	}

	skipBack(): void {
		this.apply((state, now) => skipBack(state, this.timeline, now));
	}

	destroy(): void {
		this.stopLoop();
	}

	private apply(transition: Transition): void {
		this.now = Date.now();
		this.playback = transition(this.playback, this.now);

		if (this.playback.status === 'running') {
			this.startLoop();
		} else {
			this.stopLoop();
		}
	}

	// requestAnimationFrame doesn't fire in a hidden tab, so the loop pauses on its own
	// while the page is hidden; the position catches up from the timestamps on return.
	private startLoop(): void {
		if (this.frame !== undefined) return;

		const tick = () => {
			this.now = Date.now();

			if (this.position.finished) {
				this.frame = undefined;
				this.playback = finish(this.playback, this.now);
				return;
			}

			this.frame = requestAnimationFrame(tick);
		};

		this.frame = requestAnimationFrame(tick);
	}

	private stopLoop(): void {
		if (this.frame === undefined) return;

		cancelAnimationFrame(this.frame);
		this.frame = undefined;
	}
}
