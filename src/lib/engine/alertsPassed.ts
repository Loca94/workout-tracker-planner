import { alertsInWindow } from './alertScheduler';
import type { Alert } from './timeline';

export type Frame = {
	at: number;
	elapsedMs: number;
	finished: boolean;
};

// Frames stop while the page is hidden, so a longer gap would replay alerts nobody saw.
const LONGEST_FRAME_GAP_MS = 1_000;

export function alertsPassed(alerts: Alert[], previous: Frame, current: Frame): Alert[] {
	if (current.at - previous.at > LONGEST_FRAME_GAP_MS) return [];

	// The end alert sits on the timeline's last millisecond, which the clock reaches but never passes.
	const toMs = current.finished ? Infinity : current.elapsedMs;
	return alertsInWindow(alerts, previous.elapsedMs, toMs, new Set()).map((index) => alerts[index]);
}
