import { describe, expect, it } from 'vitest';
import {
	addRoundMark,
	fastestAndSlowest,
	removeLastRoundMark,
	roundDurations,
	roundStats
} from './rounds';

describe('addRoundMark', () => {
	it('adds the workout-clock time of the tap', () => {
		expect(addRoundMark([], 70_000)).toEqual([70_000]);
		expect(addRoundMark([70_000], 130_000)).toEqual([70_000, 130_000]);
	});

	it('ignores a second tap less than a second after the previous one', () => {
		const marks = [70_000];

		expect(addRoundMark(marks, 70_999)).toBe(marks);
		expect(addRoundMark(marks, 71_000)).toEqual([70_000, 71_000]);
	});
});

describe('removeLastRoundMark', () => {
	it('drops the latest mark', () => {
		expect(removeLastRoundMark([70_000, 130_000])).toEqual([70_000]);
	});

	it('leaves an empty list empty', () => {
		expect(removeLastRoundMark([])).toEqual([]);
	});
});

describe('roundStats', () => {
	const WORK_START = 10_000;

	it('has no durations before the first round', () => {
		expect(roundStats([], WORK_START)).toEqual({ count: 0 });
	});

	it('measures the first round from the end of the prep', () => {
		expect(roundStats([70_000], WORK_START)).toEqual({
			count: 1,
			durations: { lastMs: 60_000, averageMs: 60_000 }
		});
	});

	it('gives the last round duration and the average of all rounds', () => {
		expect(roundStats([70_000, 100_000], WORK_START)).toEqual({
			count: 2,
			durations: { lastMs: 30_000, averageMs: 45_000 }
		});
	});
});

describe('roundDurations', () => {
	it('lists each round, the first measured from the end of the prep', () => {
		expect(roundDurations([70_000, 100_000, 145_000], 10_000)).toEqual([60_000, 30_000, 45_000]);
	});

	it('is empty before the first round', () => {
		expect(roundDurations([], 10_000)).toEqual([]);
	});
});

describe('fastestAndSlowest', () => {
	it('finds the fastest and the slowest round', () => {
		expect(fastestAndSlowest([60_000, 30_000, 45_000])).toEqual({ fastest: 1, slowest: 0 });
	});

	it('picks the earlier round on a tie', () => {
		expect(fastestAndSlowest([40_000, 30_000, 30_000, 50_000, 50_000])).toEqual({
			fastest: 1,
			slowest: 3
		});
	});

	it('has nothing to compare with fewer than two rounds', () => {
		expect(fastestAndSlowest([])).toBeUndefined();
		expect(fastestAndSlowest([60_000])).toBeUndefined();
	});

	it('has nothing to compare when every round took the same time', () => {
		expect(fastestAndSlowest([30_000, 30_000])).toBeUndefined();
	});
});
