import { describe, expect, it } from 'vitest';
import { copyName } from './copyName';
import { nameSchema } from './fields';

describe('copyName', () => {
	it('adds "(copy)"', () => {
		expect(copyName('Swing Tabata', ['Swing Tabata'])).toBe('Swing Tabata (copy)');
	});

	it('counts up when the copy name is taken', () => {
		const taken = ['Swing Tabata', 'Swing Tabata (copy)', 'Swing Tabata (copy 2)'];

		expect(copyName('Swing Tabata', taken)).toBe('Swing Tabata (copy 3)');
	});

	it('shortens a long name so the copy is still a valid name', () => {
		const long = 'x'.repeat(60);
		const copy = copyName(long, [long]);

		expect(copy).toBe(`${'x'.repeat(53)} (copy)`);
		expect(nameSchema.safeParse(copy).success).toBe(true);
	});
});
