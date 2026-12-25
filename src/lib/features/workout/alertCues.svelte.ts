import { alertsPassed, type Frame } from '#lib/engine/alertsPassed.ts';
import type { PlaybackPosition } from '#lib/engine/playback.ts';
import type { Alert } from '#lib/engine/timeline.ts';
import type { AlertType } from '#lib/model/alertType.ts';

const FLASH_MS = 300;

const VIBRATION_PATTERNS: Partial<Record<AlertType, number[]>> = {
	go: [200],
	switch: [100, 100, 100],
	end: [200, 100, 200, 100, 200]
};

function flashes(type: AlertType, muted: boolean): boolean {
	if (type === 'go' || type === 'switch') return true;
	return type === 'end' && muted;
}

/** Flashes the screen and vibrates the phone for the alerts the clock passes, one frame at a time. */
export class AlertCues {
	flashing: boolean = $state(false);

	private readonly alerts: Alert[];
	private previous: Frame | undefined;
	private flashTimeout: ReturnType<typeof setTimeout> | undefined;

	constructor(alerts: Alert[]) {
		this.alerts = alerts;
	}

	/** After a start, resume or skip, so the alert at the new position still fires and none before it does. */
	startFrom(position: PlaybackPosition, now: number): void {
		this.previous = { at: now, elapsedMs: position.elapsedMs, finished: false };
	}

	onFrame(position: PlaybackPosition, now: number, muted: boolean): void {
		const current = { at: now, elapsedMs: position.elapsedMs, finished: position.finished };
		const passed = this.previous ? alertsPassed(this.alerts, this.previous, current) : [];
		this.previous = current;

		for (const alert of passed) this.cue(alert.type, muted);
	}

	stop(): void {
		clearTimeout(this.flashTimeout);
		this.flashing = false;
	}

	private cue(type: AlertType, muted: boolean): void {
		const pattern = VIBRATION_PATTERNS[type];
		if (pattern && 'vibrate' in navigator) navigator.vibrate(pattern);

		if (flashes(type, muted)) this.flash();
	}

	private flash(): void {
		clearTimeout(this.flashTimeout);
		this.flashing = true;
		this.flashTimeout = setTimeout(() => (this.flashing = false), FLASH_MS);
	}
}
