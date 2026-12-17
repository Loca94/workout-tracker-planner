import { expect, test } from '@playwright/test';

test('a duplicated workout can be played', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Duplicate Swing Tabata' }).click();
	await page.getByRole('link', { name: 'Play Swing Tabata (copy)' }).click();

	await expect(page).toHaveURL(/\/workout\/[0-9a-f-]{36}$/);
	await expect(page).toHaveTitle('Swing Tabata (copy)');
	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByText('Get ready')).toBeVisible();
});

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
