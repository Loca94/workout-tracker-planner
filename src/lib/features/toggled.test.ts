import { describe, expect, it } from 'vitest';
import { toggled } from './toggled';

describe('toggled', () => {
	it('adds a missing value at the end, so the order of picking is kept', () => {
		expect(toggled(['swing'], 'halo')).toEqual(['swing', 'halo']);
	});

	it('removes a value that is already there', () => {
		expect(toggled(['swing', 'halo'], 'swing')).toEqual(['halo']);
	});
});
