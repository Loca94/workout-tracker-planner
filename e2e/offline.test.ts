import { expect, test } from '@playwright/test';

test('after one visit, the app opens and starts a workout offline', async ({ page, context }) => {
	await page.goto('/');
	await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
		'href',
		'/manifest.webmanifest'
	);
	await page.evaluate(() => navigator.serviceWorker.ready);

	await context.setOffline(true);

	await page.goto('/workouts');
	await expect(page.getByRole('heading', { level: 1, name: 'Workouts' })).toBeVisible();

	await page.goto('/workout/sample-emom');
	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
});
