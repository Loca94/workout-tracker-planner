import { expect, test } from '@playwright/test';

test('a picked theme survives a reload, and Auto goes back to the device’s', async ({ page }) => {
	const html = page.locator('html');
	const dialog = page.getByRole('dialog', { name: 'Theme' });
	// The list comes from the database, so once it shows the page also reacts to clicks.
	const loaded = page.getByRole('link', { name: 'Play Swing Tabata' });
	await page.goto('/workouts');
	await expect(loaded).toBeVisible();

	await page.getByRole('button', { name: 'Theme' }).click();
	await dialog.getByRole('radio', { name: 'Aqua' }).check();
	await expect(html).toHaveAttribute('data-theme', 'aqua');

	await page.reload();
	await expect(html).toHaveAttribute('data-theme', 'aqua');
	await expect(loaded).toBeVisible();

	await page.getByRole('button', { name: 'Theme' }).click();
	await expect(dialog.getByRole('radio', { name: 'Aqua' })).toBeChecked();
	await dialog.getByRole('radio', { name: 'Auto' }).check();
	await expect(html).not.toHaveAttribute('data-theme');
});
