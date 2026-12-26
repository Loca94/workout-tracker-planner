import { describe, expect, it } from 'vitest';
import { roundDurationRows } from './roundDurationRows';

describe('roundDurationRows', () => {
	it('numbers the rounds and marks the fastest and slowest', () => {
		expect(roundDurationRows([60_000, 30_000, 45_000])).toEqual([
			{ round: 1, time: '01:00', share: 1, note: 'slowest' },
			{ round: 2, time: '00:30', share: 0.5, note: 'fastest' },
			{ round: 3, time: '00:45', share: 0.75 }
		]);
	});

	it('marks nothing with a single round', () => {
		expect(roundDurationRows([60_000])).toEqual([{ round: 1, time: '01:00', share: 1 }]);
	});
});
