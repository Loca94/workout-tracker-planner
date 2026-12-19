import { expect, test, type Locator, type Page } from '@playwright/test';

function card(page: Page, name: string): Locator {
	return page
		.getByRole('list', { name: 'Workouts' })
		.getByRole('listitem')
		.filter({ has: page.getByText(name, { exact: true }) });
}

// The list comes from the database, so the Edit button only shows once the page has hydrated.
async function openBuilder(page: Page, name: string): Promise<void> {
	await page.goto('/');
	await page.getByRole('link', { name: `Edit ${name}` }).click();
	await expect(page.getByRole('heading', { level: 1, name: `Edit ${name}` })).toBeVisible();
}

function stepper(page: Page, label: string): Locator {
	return page.getByRole('group', { name: label, exact: true });
}

test('change the rounds of a workout; the card and the timer show it after a reload', async ({
	page
}) => {
	await openBuilder(page, 'Swing Tabata');
	await expect(page).toHaveURL(/\/builder\/sample-tabata$/);

	for (let i = 0; i < 3; i++) {
		await page.getByRole('button', { name: 'Decrease Rounds' }).click();
	}
	await expect(stepper(page, 'Rounds').getByRole('status')).toHaveText('5');
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(page).toHaveURL('/');
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals · 02:20 · 1 exercise');

	await page.reload();
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals · 02:20 · 1 exercise');
});

test('rename a workout and change its EMOM; the total follows the settings', async ({ page }) => {
	await openBuilder(page, 'Swing, squat, halo EMOM');

	await expect(page.getByText('9 × 01:00 = 09:00')).toBeVisible();
	await page.getByRole('button', { name: 'Increase Interval (seconds)' }).click();
	await page.getByRole('button', { name: 'Increase Intervals' }).click();
	await expect(page.getByText('10 × 01:05 = 10:50')).toBeVisible();

	await page.getByLabel('Name', { exact: true }).fill('Legs EMOM');
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(card(page, 'Legs EMOM')).toContainText('EMOM · 10:50 · 3 exercises');
	await expect(page.getByText('Swing, squat, halo EMOM', { exact: true })).toBeHidden();
});

test('switching the mode starts from that mode’s defaults and keeps the exercises', async ({
	page
}) => {
	await openBuilder(page, '20-minute AMRAP');

	await page.getByRole('radio', { name: 'EMOM' }).check();
	await expect(page.getByText('10 × 01:00 = 10:00')).toBeVisible();
	await expect(page.getByRole('list', { name: 'Exercises' }).getByRole('listitem')).toHaveCount(5);
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(card(page, '20-minute AMRAP')).toContainText('EMOM · 10:00 · 5 exercises');
});

test('the schema refuses a hold that is longer than the EMOM interval', async ({ page }) => {
	await openBuilder(page, 'Hip mobility flow');

	await page.getByRole('radio', { name: 'EMOM' }).check();
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(page.getByRole('alert')).toContainText(
		'Row 1: the hold takes 120s but the interval is 60s'
	);
	await expect(page).toHaveURL(/\/builder\/sample-mobility$/);
});

test('a workout made only of holds has no work time or rounds', async ({ page }) => {
	await openBuilder(page, 'Hip mobility flow');
	await expect(stepper(page, 'Rest (seconds)')).toBeVisible();
	await expect(stepper(page, 'Work (seconds)')).toBeHidden();
	await expect(stepper(page, 'Rounds')).toBeHidden();

	await page.goto('/');
	await page.getByRole('link', { name: 'Edit Swing Tabata' }).click();
	await expect(stepper(page, 'Work (seconds)')).toBeVisible();
	await expect(stepper(page, 'Rounds')).toBeVisible();
});

test('a rest between rounds of its own can be switched on and off', async ({ page }) => {
	await openBuilder(page, 'Swing Tabata');
	await expect(stepper(page, 'Rest between rounds (seconds)')).toBeHidden();

	await page.getByLabel('Different rest between rounds').check();
	await expect(stepper(page, 'Rest between rounds (seconds)')).toBeVisible();
	await page.getByRole('button', { name: 'Increase Rest between rounds (seconds)' }).click();
	await page.getByRole('button', { name: 'Save' }).click();

	// 8 rounds of 20 s of work, and 15 s of rest after each of the first 7 rounds.
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals · 04:25 · 1 exercise');
});

test('Cancel asks before throwing changes away, and leaves at once without any', async ({
	page
}) => {
	await openBuilder(page, 'Swing Tabata');
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page).toHaveURL('/');

	await page.getByRole('link', { name: 'Edit Swing Tabata' }).click();
	await page.getByRole('button', { name: 'Increase Rounds' }).click();
	await page.getByRole('button', { name: 'Cancel' }).click();

	const dialog = page.getByRole('dialog', { name: 'Discard your changes?' });
	await dialog.getByRole('button', { name: 'Keep editing' }).click();
	await expect(dialog).toBeHidden();
	await expect(page).toHaveURL(/\/builder\//);

	await page.getByRole('button', { name: 'Cancel' }).click();
	await dialog.getByRole('button', { name: 'Discard' }).click();
	await expect(page).toHaveURL('/');
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals · 03:50 · 1 exercise');
});

test('an unknown workout says so', async ({ page }) => {
	await page.goto('/builder/no-such-id');
	await expect(page.getByText("This workout doesn't exist.")).toBeVisible();
});

function rows(page: Page): Locator {
	return page.getByRole('list', { name: 'Exercises' }).getByRole('listitem');
}

test('change a row’s variation, reps and load; they are kept after a reload', async ({ page }) => {
	await openBuilder(page, 'Swing Tabata');
	const row = rows(page).first();
	await expect(row.getByLabel('Done on each side')).not.toBeChecked();

	await row.getByLabel('Variation').selectOption({ label: 'One-arm swing' });
	await expect(row.getByLabel('Done on each side')).toBeChecked();
	await row.getByRole('button', { name: 'Increase Reps' }).click();
	await row.getByRole('button', { name: 'Increase Load (kg)' }).click();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page).toHaveURL('/');

	await page.getByRole('link', { name: 'Edit Swing Tabata' }).click();
	await expect(row.getByLabel('Variation')).toHaveValue('one-arm-swing');
	await expect(row.getByRole('group', { name: 'Reps' }).getByRole('status')).toHaveText('11');
	await expect(row.getByRole('group', { name: 'Load (kg)' }).getByRole('status')).toHaveText('18');
	await expect(row.getByLabel('Done on each side')).toBeChecked();
});

test('a row switched to a hold and back keeps its reps', async ({ page }) => {
	await openBuilder(page, 'Swing Tabata');
	const row = rows(page).first();
	const type = row.getByRole('radiogroup', { name: 'Type' });

	await type.getByRole('radio', { name: 'Hold' }).check();
	await expect(row.getByRole('group', { name: 'Hold (seconds)' }).getByRole('status')).toHaveText(
		'30'
	);
	await expect(stepper(page, 'Work (seconds)')).toBeHidden();

	await type.getByRole('radio', { name: 'Reps' }).check();
	await expect(row.getByRole('group', { name: 'Reps' }).getByRole('status')).toHaveText('10');
	await expect(stepper(page, 'Work (seconds)')).toBeVisible();
});

test('duplicate and remove rows; a workout without any can’t be saved', async ({ page }) => {
	await openBuilder(page, 'Swing, squat, halo EMOM');
	await expect(rows(page)).toHaveCount(3);

	await page.getByRole('button', { name: 'Duplicate exercise 1' }).click();
	await expect(rows(page)).toHaveCount(4);
	await expect(rows(page).nth(1).getByRole('group', { name: '2. Swing' })).toBeVisible();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(card(page, 'Swing, squat, halo EMOM')).toContainText('4 exercises');

	await page.getByRole('link', { name: 'Edit Swing, squat, halo EMOM' }).click();
	for (let remaining = 4; remaining > 0; remaining--) {
		await page.getByRole('button', { name: 'Remove exercise 1' }).click();
		await expect(rows(page)).toHaveCount(remaining - 1);
	}
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('alert')).toContainText('A workout needs at least one exercise');
});
