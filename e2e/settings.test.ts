import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a picked theme survives a reload, and Auto goes back to the device’s', async ({ page }) => {
	const html = page.locator('html');
	await page.goto('/settings');

	await page.getByRole('radio', { name: 'Aqua' }).check();
	await expect(html).toHaveAttribute('data-theme', 'aqua');

	await page.reload();
	await expect(html).toHaveAttribute('data-theme', 'aqua');
	await expect(page.getByRole('radio', { name: 'Aqua' })).toBeChecked();

	await page.getByRole('radio', { name: 'Auto' }).check();
	await expect(html).not.toHaveAttribute('data-theme');
});

test('the get-ready length and the alert switches are kept, and the timer uses them', async ({
	page
}) => {
	await page.goto('/settings');
	await expect(page.getByRole('radio', { name: '10 s' })).toBeChecked();
	await expect(page.getByRole('checkbox', { name: 'Halfway' })).toBeChecked();

	await page.getByRole('radio', { name: '15 s' }).check();
	await page.getByRole('checkbox', { name: 'Halfway' }).uncheck();

	await page.reload();
	await expect(page.getByRole('radio', { name: '15 s' })).toBeChecked();
	await expect(page.getByRole('checkbox', { name: 'Halfway' })).not.toBeChecked();
	await expect(page.getByRole('checkbox', { name: 'Countdown ticks (3, 2, 1)' })).toBeChecked();

	await page.goto('/workout/sample-emom');
	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByLabel(/^Time left: 00:1[1-5]$/)).toBeVisible();
});

test('the get-ready length is locked while a workout is unfinished, and the alert switches are not', async ({
	page
}) => {
	page.on('dialog', (dialog) => dialog.accept());
	await page.goto('/workout/sample-emom');
	await page.getByRole('button', { name: 'Start' }).click();
	await page.goto('/settings');

	await expect(page.getByRole('radio', { name: '15 s' })).toBeDisabled();
	await expect(page.getByRole('checkbox', { name: 'Halfway' })).toBeEnabled();

	await page.getByRole('link', { name: /Resume or discard/ }).click();
	await page.getByRole('button', { name: 'Discard' }).click();
	await page.goto('/settings');
	await expect(page.getByRole('radio', { name: '15 s' })).toBeEnabled();
});

test('a backup can be exported, rejected when bad, and imported with Replace', async ({ page }) => {
	await page.goto('/settings');

	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Export backup' }).click();
	const file = await download;
	expect(file.suggestedFilename()).toMatch(/^workout-planner-backup-\d{4}-\d{2}-\d{2}\.json$/);
	const backup = JSON.parse(await readFile((await file.path()) ?? '', 'utf8'));

	const input = page.getByLabel('Import a backup');
	await input.setInputFiles({
		name: 'notes.json',
		mimeType: 'application/json',
		buffer: Buffer.from('{}')
	});
	await expect(page.getByRole('alert')).toContainText('app:');

	const kept = { ...backup, workouts: backup.workouts.slice(0, 1) };
	await input.setInputFiles({
		name: 'backup.json',
		mimeType: 'application/json',
		buffer: Buffer.from(JSON.stringify(kept))
	});
	const choice = page.getByRole('dialog', { name: 'Import this backup?' });
	await expect(choice).toContainText('1 workout');
	await choice.getByRole('button', { name: 'Replace' }).click();
	await page
		.getByRole('dialog', { name: 'Replace everything?' })
		.getByRole('button', { name: 'Replace everything' })
		.click();
	await expect(page.getByRole('status')).toContainText('Imported');

	await page.goto('/workouts');
	await expect(page.getByRole('link', { name: /^Play / })).toHaveCount(1);
});

test('Install app shows when the browser offers it, and opens the browser’s prompt', async ({
	page
}) => {
	await page.goto('/settings');
	const app = page.getByRole('group', { name: 'App' });
	await expect(app).toContainText('use your browser’s menu');

	// Headless Chromium never offers an install, so the test sends the event itself.
	await page.evaluate(() => {
		const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
			prompt: async () => {
				document.body.dataset.installPrompted = 'yes';
			}
		});
		window.dispatchEvent(offer);
	});
	await app.getByRole('button', { name: 'Install app' }).click();

	await expect(page.locator('body')).toHaveAttribute('data-install-prompted', 'yes');
	await expect(app.getByRole('button', { name: 'Install app' })).toBeHidden();
});
