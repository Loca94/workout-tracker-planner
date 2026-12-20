import { expect, test, type Locator, type Page } from '@playwright/test';

function workouts(page: Page): Locator {
	return page.getByRole('list', { name: 'Workouts' }).getByRole('listitem');
}

function names(page: Page): Locator {
	return workouts(page).locator('p.font-semibold');
}

async function openWorkouts(page: Page): Promise<void> {
	await page.goto('/workouts');
	await expect(workouts(page).first()).toBeVisible();
}

async function chooseFromMenu(page: Page, workout: string, action: string): Promise<void> {
	await page.getByRole('button', { name: `More actions for ${workout}` }).click();
	await page.getByRole('button', { name: `${action} ${workout}`, exact: true }).click();
}

test('Workouts lists the starter workouts A to Z with mode, duration and size', async ({
	page
}) => {
	await openWorkouts(page);

	await expect(names(page)).toHaveText([
		'20-minute AMRAP',
		'Hip mobility flow',
		'Swing Tabata',
		'Swing, squat, halo EMOM'
	]);
	await expect(workouts(page).nth(2)).toContainText('Intervals · 03:50 · 1 exercise');
});

test('duplicate a workout; the copy is still there after a reload', async ({ page }) => {
	await openWorkouts(page);

	await chooseFromMenu(page, 'Swing Tabata', 'Duplicate');
	await expect(names(page)).toContainText(['Swing Tabata', 'Swing Tabata (copy)']);
	await expect(page.getByRole('button', { name: 'Duplicate Swing Tabata' })).toBeHidden();

	await page.reload();
	await expect(workouts(page)).toHaveCount(5);
	await expect(
		workouts(page).filter({ has: page.getByText('Swing Tabata (copy)', { exact: true }) })
	).toContainText('Intervals · 03:50 · 1 exercise');
});

test('a favourite stays after a reload and leads the suggested workouts on Home', async ({
	page
}) => {
	await openWorkouts(page);
	const star = page.getByRole('button', { name: 'Favourite Swing, squat, halo EMOM' });

	await star.click();
	await expect(star).toHaveAttribute('aria-pressed', 'true');
	await page.reload();
	await expect(star).toHaveAttribute('aria-pressed', 'true');

	await page.goto('/');
	await expect(
		page.getByRole('list', { name: 'Suggested workouts' }).getByRole('listitem').first()
	).toContainText('Swing, squat, halo EMOM');
});

test('delete asks first; Cancel keeps the workout, Delete removes it for good', async ({
	page
}) => {
	await openWorkouts(page);
	const dialog = page.getByRole('dialog', { name: 'Delete Swing Tabata?' });

	await chooseFromMenu(page, 'Swing Tabata', 'Delete');
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	await expect(dialog).toBeHidden();
	await expect(workouts(page)).toHaveCount(4);

	await chooseFromMenu(page, 'Swing Tabata', 'Delete');
	await dialog.getByRole('button', { name: 'Delete' }).click();
	await expect(workouts(page)).toHaveCount(3);
	await expect(names(page)).not.toContainText(['Swing Tabata']);

	await page.reload();
	await expect(workouts(page)).toHaveCount(3);
});
