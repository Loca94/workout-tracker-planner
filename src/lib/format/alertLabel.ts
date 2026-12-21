import type { AlertType } from '#lib/model/alertType.ts';

export const ALERT_LABELS: Record<AlertType, string> = {
	announce: 'Next exercise (5 s before)',
	tick: 'Countdown ticks (3, 2, 1)',
	go: 'Go',
	switch: 'Switch side',
	halfway: 'Halfway',
	end: 'End'
};
