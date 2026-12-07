import { describe, expect, it } from 'vitest';
import { addRoundMark, removeLastRoundMark, roundStats } from './rounds';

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

	it('has no splits before the first round', () => {
		expect(roundStats([], WORK_START)).toEqual({ count: 0 });
	});

	it('measures the first round from the end of the prep', () => {
		expect(roundStats([70_000], WORK_START)).toEqual({
			count: 1,
			splits: { lastMs: 60_000, averageMs: 60_000 }
		});
	});

	it('gives the latest split and the average of all rounds', () => {
		expect(roundStats([70_000, 100_000], WORK_START)).toEqual({
			count: 2,
			splits: { lastMs: 30_000, averageMs: 45_000 }
		});
	});
});
