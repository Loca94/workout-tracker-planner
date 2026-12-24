import { describe, expect, it } from 'vitest';
import { isAppleMobile } from './appleMobile';

const IPHONE =
	'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';
const MAC_SAFARI =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15';
const ANDROID =
	'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

describe('isAppleMobile', () => {
	it.each([
		['an iPhone', IPHONE, 5, true],
		['an iPad asking for desktop sites', MAC_SAFARI, 5, true],
		['a Mac', MAC_SAFARI, 0, false],
		['an Android phone', ANDROID, 5, false]
	])('tells %s', (_device, userAgent, maxTouchPoints, expected) => {
		expect(isAppleMobile(userAgent, maxTouchPoints)).toBe(expected);
	});
});
