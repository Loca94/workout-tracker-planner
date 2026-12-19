import { describe, expect, it } from 'vitest';
import { emomTotalLabel } from './emomTotalLabel';

describe('emomTotalLabel', () => {
	it('shows the count, the interval and the total', () => {
		expect(emomTotalLabel(14, 90)).toBe('14 × 01:30 = 21:00');
	});

	it('goes to hours for a long workout', () => {
		expect(emomTotalLabel(100, 60)).toBe('100 × 01:00 = 1:40:00');
	});
});
