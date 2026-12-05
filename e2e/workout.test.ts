import { expect, test } from '@playwright/test';

test('the EMOM timer counts down the prep, then the first minute', async ({ page }) => {
	await page.clock.install();
	await page.goto('/workout/sample-emom');

	await expect(page.getByText('Get ready')).toBeVisible();
	await expect(page.getByLabel('Time left: 00:10')).toBeVisible();
	await expect(page.getByText('Next: Two-hand swing ×15 · 24 kg')).toBeVisible();

	await page.getByRole('button', { name: 'Start' }).click();
	await page.clock.runFor(11_000);

	await expect(page.getByText('Minute 1 / 9')).toBeVisible();
	await expect(page.getByLabel('Time left: 00:59')).toBeVisible();
	await expect(page.getByText('Two-hand swing ×15 · 24 kg', { exact: true })).toBeVisible();
	await expect(page.getByText('Next: Goblet squat ×10 · 16 kg')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Start' })).toBeHidden();
});
