import { playAlertSound, type ScheduledSound } from './alertSound';
import { idlePlayback, playbackPosition, type PlaybackState } from './playback';
import type { Alert, Timeline } from './timeline';

const LOOKAHEAD_MS = 2_000;
const INTERVAL_MS = 250;

export type AlertScheduler = {
	update: (playback: PlaybackState) => void;
	setMuted: (muted: boolean) => void;
	stop: () => void;
};

/** Indexes of the alerts with `fromMs <= atMs < toMs` that aren't in `skip`. */
export function alertsInWindow(
	alerts: Alert[],
	fromMs: number,
	toMs: number,
	skip: ReadonlySet<number>
): number[] {
	const indexes: number[] = [];
	for (const [index, alert] of alerts.entries()) {
		if (alert.atMs >= fromMs && alert.atMs < toMs && !skip.has(index)) indexes.push(index);
	}
	return indexes;
}

/**
 * Plays the timeline's alerts on the audio clock, which keeps time even when the page's timers
 * are throttled. Every 250 ms it schedules the alerts due in the next 2 s. Any change (pause,
 * resume, skip, mute) cancels what hasn't started yet and schedules again from the new position.
 */
export function createAlertScheduler(timeline: Timeline, context: AudioContext): AlertScheduler {
	let playback = idlePlayback;
	let muted = false;
	let interval: ReturnType<typeof setInterval> | undefined;
	let scheduled = new Set<number>();
	let sounds: ScheduledSound[] = [];

	function scheduleAhead(): void {
		const elapsedMs = playbackPosition(playback, timeline, Date.now()).elapsedMs;
		const due: number[] = alertsInWindow(
			timeline.alerts,
			elapsedMs,
			elapsedMs + LOOKAHEAD_MS,
			scheduled
		);

		for (const index of due) {
			const alert = timeline.alerts[index];
			const at = context.currentTime + (alert.atMs - elapsedMs) / 1000;
			sounds.push(playAlertSound(context, alert.type, at));
			scheduled.add(index);
		}

		sounds = sounds.filter((sound) => sound.endsAt > context.currentTime);
	}

	// A sound that has already started plays to the end, so a pause never cuts a beep in half.
	function cancelUpcoming(): void {
		for (const sound of sounds) {
			if (sound.startsAt > context.currentTime) sound.cancel();
		}
		sounds = [];
		scheduled = new Set();
	}

	function stopInterval(): void {
		clearInterval(interval);
		interval = undefined;
	}

	function reschedule(): void {
		cancelUpcoming();
		stopInterval();
		if (playback.status !== 'running' || muted) return;

		scheduleAhead();
		interval = setInterval(scheduleAhead, INTERVAL_MS);
	}

	return {
		update: (next) => {
			playback = next;
			reschedule();
		},
		setMuted: (next) => {
			muted = next;
			reschedule();
		},
		stop: () => {
			cancelUpcoming();
			stopInterval();
			void context.close();
		}
	};
}
