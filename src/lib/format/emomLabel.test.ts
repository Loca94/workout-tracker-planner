import { describe, expect, it } from 'vitest';
import { emomLabel } from './emomLabel';

describe('emomLabel', () => {
	it('counts minutes when each interval is one minute', () => {
		expect(emomLabel(2, 9, 60)).toBe('Minute 2 / 9');
	});

	it('counts intervals when they are shorter or longer than a minute', () => {
		expect(emomLabel(3, 10, 30)).toBe('Interval 3 / 10');
		expect(emomLabel(1, 5, 120)).toBe('Interval 1 / 5');
	});
});
