import { playAlerts } from '#lib/engine/alertScheduler.ts';
import { createAudioContext } from '#lib/engine/alertSound.ts';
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
	type PlaybackState,
	type PlaybackStatus
} from '#lib/engine/playback.ts';
import {
	addRoundMark,
	removeLastRoundMark,
	roundStats,
	type RoundStats
} from '#lib/engine/rounds.ts';
import { workStartMs, type Timeline } from '#lib/engine/timeline.ts';
import { ScreenWakeLock } from './screenWakeLock.svelte';

type Transition = (state: PlaybackState, now: number) => PlaybackState;

/**
 * Create it while a component is setting up: its effects (frame loop, alerts, wake lock) then
 * belong to that component, and Svelte stops them when the component goes away.
 */
export class Session {
	readonly timeline: Timeline;
	playback: PlaybackState = $state.raw(idlePlayback);
	now: number = $state(Date.now());
	muted: boolean = $state(false);
	// Kept apart from playback, so a round tap doesn't restart the alerts effect.
	roundMarksMs: number[] = $state.raw([]);
	/** The reps done in the unfinished last round of an AMRAP, entered on the finished screen. */
	extraReps: number = $state(0);
	readonly status: PlaybackStatus;
	readonly position: PlaybackPosition;
	readonly rounds: RoundStats;
	readonly wakeLock: ScreenWakeLock;

	private audio: AudioContext | undefined = $state.raw();

	constructor(timeline: Timeline) {
		this.timeline = timeline;
		this.status = $derived(this.playback.status);
		this.position = $derived(playbackPosition(this.playback, this.timeline, this.now));
		this.rounds = $derived(roundStats(this.roundMarksMs, workStartMs(this.timeline)));
		this.wakeLock = new ScreenWakeLock(() => this.status === 'running' || this.status === 'paused');

		$effect(() => {
			if (this.status === 'running') return this.runFrameLoop();
		});

		$effect(() => {
			if (!this.audio || this.muted || this.status !== 'running') return;
			return playAlerts(this.timeline, this.audio, this.playback);
		});

		$effect(() => {
			const audio = this.audio;
			if (audio) return () => void audio.close();
		});
	}

	/** Must be called from a tap: browsers only allow audio to start inside a user gesture. */
	start(): void {
		if (this.status !== 'idle') return;

		this.audio = createAudioContext();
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

	/** Only counts while the work is running: not in the prep, and not while paused. */
	markRound(): void {
		if (this.status !== 'running') return;

		this.now = Date.now();
		const segment = this.timeline.segments[this.position.segmentIndex];
		if (segment.kind !== 'work') return;

		this.roundMarksMs = addRoundMark(this.roundMarksMs, this.position.elapsedMs);
	}

	undoRound(): void {
		this.roundMarksMs = removeLastRoundMark(this.roundMarksMs);
	}

	toggleMute(): void {
		this.muted = !this.muted;
	}

	private apply(transition: Transition): void {
		this.now = Date.now();
		this.playback = transition(this.playback, this.now);
	}

	// requestAnimationFrame doesn't fire in a hidden tab, so the loop pauses on its own
	// while the page is hidden; the position catches up from the timestamps on return.
	private runFrameLoop(): () => void {
		let frame = 0;

		const tick = () => {
			this.now = Date.now();
			if (this.position.finished) {
				this.playback = finish(this.playback, this.now);
				return;
			}
			frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}
}
