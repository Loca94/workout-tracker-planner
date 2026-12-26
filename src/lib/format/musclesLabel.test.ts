import { describe, expect, it } from 'vitest';
import { musclesLabel } from './musclesLabel';

describe('musclesLabel', () => {
	it('names the primary groups, then the secondary ones', () => {
		expect(
			musclesLabel({ primary: ['shoulders', 'quads'], secondary: ['upper-back', 'grip', 'core'] })
		).toBe('Trains shoulders and quads, plus upper back, grip and core');
	});

	it('leaves out an empty list', () => {
		expect(musclesLabel({ primary: ['core'], secondary: [] })).toBe('Trains core');
		expect(musclesLabel({ primary: [], secondary: ['grip'] })).toBe('Trains grip as secondary');
	});

	it('says when no muscles are set', () => {
		expect(musclesLabel({ primary: [], secondary: [] })).toBe('No muscles set');
	});
});
