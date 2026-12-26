import { describe, expect, it } from 'vitest';
import { niceTicks, showsLabel } from './chartScale';

describe('niceTicks', () => {
	it.each([
		{ max: 7, ticks: [0, 2, 4, 6, 8] },
		{ max: 38, ticks: [0, 10, 20, 30, 40] },
		{ max: 40, ticks: [0, 10, 20, 30, 40] },
		{ max: 1250, ticks: [0, 500, 1000, 1500] },
		{ max: 2, ticks: [0, 1, 2] },
		{ max: 0, ticks: [0, 1] }
	])('covers $max with round, whole-number steps', ({ max, ticks }) => {
		expect(niceTicks(max)).toEqual(ticks);
	});
});

describe('showsLabel', () => {
	it('keeps every label that fits and always the latest', () => {
		const shown = (count: number, maxLabels: number) =>
			Array.from({ length: count }, (_, index) => index).filter((index) =>
				showsLabel(index, count, maxLabels)
			);

		expect(shown(4, 6)).toEqual([0, 1, 2, 3]);
		expect(shown(12, 5)).toEqual([2, 5, 8, 11]);
	});
});
