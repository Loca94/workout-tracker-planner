import { describe, expect, it } from 'vitest';
import { sideLabel } from './sideLabel';

describe('sideLabel', () => {
	it('names the side being held', () => {
		expect(sideLabel('L', false)).toBe('Left side');
		expect(sideLabel('R', false)).toBe('Right side');
	});

	it('says "Switch side" while the side is changing', () => {
		expect(sideLabel('R', true)).toBe('Switch side');
	});
});
