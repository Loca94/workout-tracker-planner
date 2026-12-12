import { describe, expect, it } from 'vitest';
import { variationCountLabel } from './variationCountLabel';

describe('variationCountLabel', () => {
	it('says "1 variation" for one, and the plural otherwise', () => {
		expect(variationCountLabel(1)).toBe('1 variation');
		expect(variationCountLabel(4)).toBe('4 variations');
	});
});
