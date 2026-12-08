import { describe, expect, it } from 'vitest';
import { amrapSummary } from './amrapSummary';

const WORK_START = 10_000;

describe('amrapSummary', () => {
	it('gives the result and a numbered duration per round, marking the fastest and slowest', () => {
		expect(amrapSummary([70_000, 100_000, 145_000], WORK_START, 12)).toEqual({
			result: '3 rounds + 12 reps',
			roundDurations: [
				{ round: 1, time: '01:00', note: 'slowest' },
				{ round: 2, time: '00:30', note: 'fastest' },
				{ round: 3, time: '00:45' }
			]
		});
	});

	it('marks nothing with a single round', () => {
		expect(amrapSummary([70_000], WORK_START, 0)).toEqual({
			result: '1 round',
			roundDurations: [{ round: 1, time: '01:00' }]
		});
	});

	it('has no round durations when no round was finished', () => {
		expect(amrapSummary([], WORK_START, 8)).toEqual({
			result: '0 rounds + 8 reps',
			roundDurations: []
		});
	});
});
