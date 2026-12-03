import { expect, test } from '@playwright/test';

for (const path of ['/dev', '/dev/timeline', '/dev/ui']) {
	test(`${path} is hidden in a production build`, async ({ page }) => {
		const response = await page.goto(path);

		expect(response?.status()).toBe(404);
	});
}
