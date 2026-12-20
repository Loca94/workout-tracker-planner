import { expect, test, type Page } from '@playwright/test';
import { savedSessions } from './savedSessions';

const T0 = new Date('2026-01-05T08:00:00');

/** Starts the AMRAP with one round done after a minute, on a frozen page clock. */
async function startWithOneRound(page: Page): Promise<void> {
	await page.clock.install({ time: T0 });
	await page.goto('/workout/sample-amrap');
	await page.clock.pauseAt(new Date(T0.getTime() + 60_000));

	await page.getByRole('button', { name: 'Start' }).click();
	await page.getByRole('button', { name: 'Skip forward' }).click();
	await page.clock.runFor(60_000);
	await page.getByRole('button', { name: 'Round done' }).click();
}

test('after a reload, Resume carries on from where the page closed', async ({ page }) => {
	await startWithOneRound(page);
	await page.clock.runFor(10_000);

	page.on('dialog', (dialog) => dialog.accept());
	await page.reload();
	await page.clock.runFor(10 * 60_000);

	// The last save can be up to 5 s before the reload.
	await expect(page.getByLabel(/^Time left: 18:5\d$/)).toBeVisible();
	await expect(page.getByText('Rounds 1')).toBeVisible();

	await page.getByRole('button', { name: 'Resume' }).click();
	await page.clock.runFor(30_000);

	await expect(page.getByText('Paused')).toBeHidden();
	await expect(page.getByLabel(/^Time left: 18:2\d$/)).toBeVisible();

	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();
	// The pages' database reads need the clock to move.
	await page.clock.resume();
	await expect
		.poll(() => savedSessions(page))
		.toMatchObject([{ status: 'abandoned', result: { kind: 'rounds' } }]);
	await page.getByRole('link', { name: 'Back to home' }).click();

	await expect(page.getByRole('link', { name: 'Play 20-minute AMRAP' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Unfinished workout' })).toBeHidden();
});

test('Home offers the workout you started, even once it is deleted', async ({ page }) => {
	await startWithOneRound(page);

	page.on('dialog', (dialog) => dialog.accept());
	await page.clock.resume();
	await page.goto('/workouts');
	await page.getByRole('button', { name: 'More actions for 20-minute AMRAP' }).click();
	await page.getByRole('button', { name: 'Delete' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
	await page.goto('/');

	const unfinished = page.getByRole('region', { name: 'Unfinished workout' });
	await expect(unfinished).toContainText('20-minute AMRAP');
	await unfinished.getByRole('link', { name: 'Resume' }).click();
	await expect(page.getByText('Rounds 1')).toBeVisible();

	await page.getByRole('link', { name: 'Back to home' }).click();
	await unfinished.getByRole('button', { name: 'Discard' }).click();
	await expect(unfinished).toBeHidden();
});

test('Discard on the workout page gives a fresh start', async ({ page }) => {
	await startWithOneRound(page);

	page.on('dialog', (dialog) => dialog.accept());
	await page.reload();
	await page.clock.resume();
	await page.getByRole('button', { name: 'Discard' }).click();

	await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Resume' })).toBeHidden();
});
