import { describe, expect, it } from 'vitest';
import { alertsPassed, type Frame } from './alertsPassed';
import type { Alert } from './timeline';

const alerts: Alert[] = [
	{ atMs: 10_000, segmentIndex: 1, type: 'go' },
	{ atMs: 70_000, segmentIndex: 2, type: 'go' },
	{ atMs: 130_000, segmentIndex: 2, type: 'end' }
];

function frame(at: number, elapsedMs: number, finished = false): Frame {
	return { at, elapsedMs, finished };
}

describe('alertsPassed', () => {
	it('returns the alerts from the previous frame up to, not including, this one', () => {
		expect(alertsPassed(alerts, frame(0, 9_990), frame(16, 10_006))).toEqual([alerts[0]]);
		expect(alertsPassed(alerts, frame(0, 9_984), frame(16, 10_000))).toEqual([]);
		expect(alertsPassed(alerts, frame(16, 10_000), frame(32, 10_016))).toEqual([alerts[0]]);
	});

	it('includes the end alert on the frame that reaches the end', () => {
		expect(alertsPassed(alerts, frame(0, 129_990), frame(16, 130_000, true))).toEqual([alerts[2]]);
	});

	it('returns nothing after a gap, as when the page comes back from the background', () => {
		expect(alertsPassed(alerts, frame(0, 9_000), frame(5_000, 14_000))).toEqual([]);
	});
});
