import { playAlertSound, type ScheduledSound } from './alertSound';
import type { PlaybackState } from '#lib/model/playbackState.ts';
import { playbackPosition } from './playback';
import type { Alert, Timeline } from './timeline';

const SCHEDULE_AHEAD_MS = 2_000;
const RESCHEDULE_EVERY_MS = 250;

export function alertsInWindow(
	alerts: Alert[],
	fromMs: number,
	toMs: number,
	alreadyScheduled: ReadonlySet<number>
): number[] {
	const indexes: number[] = [];
	for (const [index, alert] of alerts.entries()) {
		if (alert.atMs >= fromMs && alert.atMs < toMs && !alreadyScheduled.has(index))
			indexes.push(index);
	}
	return indexes;
}

export function playAlerts(
	timeline: Timeline,
	context: AudioContext,
	playback: PlaybackState
): () => void {
	const scheduled = new Set<number>();
	let sounds: ScheduledSound[] = [];

	function scheduleOnAudioClock(): void {
		const elapsedMs = playbackPosition(playback, timeline, Date.now()).elapsedMs;
		const due = alertsInWindow(
			timeline.alerts,
			elapsedMs,
			elapsedMs + SCHEDULE_AHEAD_MS,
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

	scheduleOnAudioClock();
	const interval = setInterval(scheduleOnAudioClock, RESCHEDULE_EVERY_MS);

	return () => {
		clearInterval(interval);
		cancelSoundsNotYetStarted(sounds, context.currentTime);
	};
}

function cancelSoundsNotYetStarted(sounds: ScheduledSound[], currentTime: number): void {
	for (const sound of sounds) {
		if (sound.startsAt > currentTime) sound.cancel();
	}
}
