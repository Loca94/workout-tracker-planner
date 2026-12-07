import { describe, expect, it } from 'vitest';
import { alertsInWindow } from './alertScheduler';
import type { Alert } from './timeline';

const alerts: Alert[] = [
	{ atMs: 5_000, segmentIndex: 1, type: 'announce' },
	{ atMs: 7_000, segmentIndex: 1, type: 'tick' },
	{ atMs: 8_000, segmentIndex: 1, type: 'tick' },
	{ atMs: 9_000, segmentIndex: 1, type: 'tick' },
	{ atMs: 10_000, segmentIndex: 1, type: 'go' }
];

describe('alertsInWindow', () => {
	it('returns the alerts from the start of the window up to, not including, its end', () => {
		expect(alertsInWindow(alerts, 7_000, 9_000, new Set())).toEqual([1, 2]);
	});

	it('leaves out the alerts already scheduled', () => {
		expect(alertsInWindow(alerts, 7_000, 11_000, new Set([1, 2]))).toEqual([3, 4]);
	});

	it('skips the alerts before the window, as after a resume or a skip', () => {
		expect(alertsInWindow(alerts, 9_500, 11_500, new Set())).toEqual([4]);
	});

	it('returns nothing for a window with no alerts', () => {
		expect(alertsInWindow(alerts, 0, 2_000, new Set())).toEqual([]);
	});
});
