import { playAlerts } from '#lib/engine/alertScheduler.ts';
import { createAudioContextDuringTap } from '#lib/engine/alertSound.ts';
import {
	finish,
	idlePlayback,
	pause,
	playbackPosition,
	resume,
	skipBack,
	skipForward,
	start,
	type PlaybackPosition
} from '#lib/engine/playback.ts';
import {
	addRoundMark,
	removeLastRoundMark,
	roundStats,
	type RoundStats
} from '#lib/engine/rounds.ts';
import { workStartMs, type Timeline } from '#lib/engine/timeline.ts';
import type { ActiveSession } from '#lib/model/activeSession.ts';
import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
import type { PlaybackState, PlaybackStatus } from '#lib/model/playbackState.ts';
import { clearActiveSession, saveActiveSession } from '#lib/storage/activeSessionRepo.ts';
import { AlertCues } from './alertCues.svelte';
import { finishedSession } from './finishedSession';
import { SavedSession } from '#lib/features/session/savedSession.svelte.ts';
import { pageIsVisible } from './pageVisibility.svelte';
import { ScreenWakeLock } from './screenWakeLock.svelte';

type Transition = (state: PlaybackState, now: number) => PlaybackState;

const SAVE_EVERY_MS = 5_000;

export class Session {
	readonly timeline: Timeline;
	playback: PlaybackState = $state.raw(idlePlayback);
	now: number = $state(Date.now());
	muted: boolean = $state(false);
	roundMarksMs: number[] = $state.raw([]);
	record: SavedSession | undefined = $state.raw();
	offeringResume: boolean = $state(false);
	readonly status: PlaybackStatus;
	readonly position: PlaybackPosition;
	readonly rounds: RoundStats;
	readonly wakeLock: ScreenWakeLock;
	readonly cues: AlertCues;

	private readonly enriched: EnrichedWorkout;
	private audio: AudioContext | undefined = $state.raw();
	private abandoned: boolean = $state(false);

	constructor(enriched: EnrichedWorkout, timeline: Timeline, saved?: ActiveSession) {
		this.enriched = enriched;
		this.timeline = timeline;
		this.cues = new AlertCues(timeline.alerts);

		if (saved) {
			// Paused at the last save, so the time the page was gone doesn't count.
			this.playback = pause(saved.playback, saved.savedAt);
			this.roundMarksMs = saved.roundMarksMs;
			this.offeringResume = true;
		}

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

		$effect(() => () => this.cues.stop());

		$effect(() => {
			const audio = this.audio;
			if (audio) return () => void audio.close();
		});

		// iOS suspends the audio while the app is in the background, and doesn't resume it on return.
		$effect(() => {
			if (this.audio && pageIsVisible()) void this.audio.resume();
		});

		$effect(() => this.keepSaved());
	}

	start(): void {
		if (this.status !== 'idle') return;

		this.audio = createAudioContextDuringTap();
		this.apply(start);
	}

	pause(): void {
		this.apply(pause);
	}

	resume(): void {
		this.audio ??= createAudioContextDuringTap();
		this.offeringResume = false;
		this.apply(resume);
	}

	finish(): void {
		if (this.status !== 'running' && this.status !== 'paused') return;

		this.apply((state, now) => finish(state, this.timeline, now));
		void this.moveToHistory();
	}

	skipForward(): void {
		this.apply((state, now) => skipForward(state, this.timeline, now));
	}

	skipBack(): void {
		this.apply((state, now) => skipBack(state, this.timeline, now));
	}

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

	abandon(): void {
		this.abandoned = true;
		void clearActiveSession();
	}

	private apply(transition: Transition): void {
		this.now = Date.now();
		this.playback = transition(this.playback, this.now);
		this.cues.startFrom(this.position, this.now);
	}

	// The saved workout in progress goes only once the history has it.
	private async moveToHistory(): Promise<void> {
		this.record = new SavedSession(
			finishedSession(crypto.randomUUID(), {
				enriched: this.enriched,
				timeline: this.timeline,
				playback: this.playback,
				roundMarksMs: this.roundMarksMs
			})
		);

		if (await this.record.save()) await clearActiveSession();
	}

	private keepSaved(): (() => void) | undefined {
		if (this.abandoned || this.offeringResume) return;
		if (this.status === 'idle' || this.status === 'finished') return;

		const { enriched, playback, roundMarksMs } = this;
		const save = () =>
			void saveActiveSession({ enriched, playback, roundMarksMs, savedAt: Date.now() });

		save();
		if (playback.status !== 'running') return;

		const interval = setInterval(save, SAVE_EVERY_MS);
		return () => clearInterval(interval);
	}

	private runFrameLoop(): () => void {
		let frame = 0;

		const tick = () => {
			this.now = Date.now();
			this.cues.onFrame(this.position, this.now, this.muted);
			if (this.position.finished) return this.finish();
			frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}
}
