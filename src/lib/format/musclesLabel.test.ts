import { describe, expect, it } from 'vitest';
import { musclesLabel } from './musclesLabel';

describe('musclesLabel', () => {
	it('lists the primary groups, then the secondary ones', () => {
		expect(musclesLabel({ primary: ['shoulders', 'quads'], secondary: ['grip', 'core'] })).toBe(
			'Shoulders, Quads · Grip, Core (secondary)'
		);
	});

	it('leaves out an empty list', () => {
		expect(musclesLabel({ primary: [], secondary: ['upper-back'] })).toBe('Upper back (secondary)');
	});

	it('says when no muscles are set', () => {
		expect(musclesLabel({ primary: [], secondary: [] })).toBe('No muscles set');
	});
});
