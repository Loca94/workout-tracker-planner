import { describe, expect, it } from 'vitest';
import { bellColour, hasBand } from './bellColour';

describe('bellColour', () => {
	it.each([
		[6, 'grey', true],
		[8, 'pink', false],
		[14, 'blue', true],
		[16, 'yellow', false],
		[32, 'red', false],
		[34, 'red', true],
		[36, 'grey', false]
	])('paints a %s kg bell %s', (kg, colour, band) => {
		expect(bellColour(kg)).toBe(colour);
		expect(hasBand(kg)).toBe(band);
	});
});
