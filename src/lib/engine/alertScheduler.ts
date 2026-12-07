import { playAlertSound, type ScheduledSound } from './alertSound';
import { playbackPosition, type PlaybackState } from './playback';
import type { Alert, Timeline } from './timeline';

const LOOKAHEAD_MS = 2_000;
const INTERVAL_MS = 250;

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
 * are throttled: every 250 ms it books the alerts due in the next 2 s. It follows one playback
 * state, so after a pause, skip or mute, call the returned stop function and start again.
 */
export function playAlerts(
	timeline: Timeline,
	context: AudioContext,
	playback: PlaybackState
): () => void {
	const scheduled = new Set<number>();
	let sounds: ScheduledSound[] = [];

	function scheduleAhead(): void {
		const elapsedMs = playbackPosition(playback, timeline, Date.now()).elapsedMs;
		const due = alertsInWindow(timeline.alerts, elapsedMs, elapsedMs + LOOKAHEAD_MS, scheduled);

		for (const index of due) {
			const alert = timeline.alerts[index];
			const at = context.currentTime + (alert.atMs - elapsedMs) / 1000;
			sounds.push(playAlertSound(context, alert.type, at));
			scheduled.add(index);
		}

		sounds = sounds.filter((sound) => sound.endsAt > context.currentTime);
	}

	scheduleAhead();
	const interval = setInterval(scheduleAhead, INTERVAL_MS);

	// A sound that has already started plays to the end, so a pause never cuts a beep in half.
	return () => {
		clearInterval(interval);
		for (const sound of sounds) {
			if (sound.startsAt > context.currentTime) sound.cancel();
		}
	};
}
