import { expect, test } from '@playwright/test';

test('the timer shows your edits to an exercise', async ({ page }) => {
	await page.goto('/library/exercises/swing/edit');
	const variation = page.getByRole('group', { name: 'Two-hand swing' });
	await variation.locator('summary').click();
	await variation.getByLabel('Variation name').fill('Russian swing');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Swing' })).toBeVisible();

	await page.clock.install();
	await page.goto('/workout/sample-tabata');
	await page.getByRole('button', { name: 'Start' }).click();
	await page.clock.runFor(11_500);

	await expect(page.getByRole('region', { name: 'Timer' })).toContainText('16 Russian swing ×10');
});
