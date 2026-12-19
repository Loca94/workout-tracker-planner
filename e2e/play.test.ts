import { expect, test } from '@playwright/test';

test('the timer shows your edits to an exercise', async ({ page }) => {
	await page.goto('/library/exercises/swing/edit');
	await page
		.getByRole('group', { name: 'Two-hand swing' })
		.getByLabel('Variation name')
		.fill('Russian swing');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Swing' })).toBeVisible();

	await page.clock.install();
	await page.goto('/workout/sample-tabata');
	await page.getByRole('button', { name: 'Start' }).click();
	await page.clock.runFor(11_500);

	await expect(
		page
			.getByRole('region', { name: 'Timer' })
			.getByText('Russian swing ×10 · 16 kg', { exact: true })
	).toBeVisible();
});
