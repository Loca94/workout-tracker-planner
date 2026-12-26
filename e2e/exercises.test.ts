import { expect, test, type Page } from '@playwright/test';

// The page reads the database, so its content only shows once the page has hydrated.
async function openExercise(page: Page, name: string): Promise<void> {
	await page.goto('/library/exercises');
	// A row's name is the exercise name followed by its category.
	await page
		.getByRole('link', { name: new RegExp(`^${name} (Kettlebell|Bodyweight|Mobility)`) })
		.click();
	await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

function muscle(page: Page, group: string) {
	return page.getByRole('radiogroup', { name: group });
}

test(
	'create an exercise; it is still there after a reload',
	{ tag: '@mobile' },
	async ({ page }) => {
		await page.goto('/library/exercises');
		await expect(page.getByRole('list', { name: 'Exercises' })).toBeVisible();
		await page.getByRole('link', { name: 'New exercise' }).click();

		await page.getByLabel('Name', { exact: true }).fill('Bear crawl');
		await page.getByRole('radio', { name: 'Bodyweight' }).check();
		await page.getByLabel('Done on each side').check();
		await page.getByLabel('How to').fill('Crawl on hands and feet, knees just off the floor.');
		await page.getByRole('button', { name: 'Add tip' }).click();
		await page.getByLabel('Tip 1', { exact: true }).fill('Keep the knees low');
		await page.locator('[data-muscle=quads]').first().click();
		await expect(muscle(page, 'Quads').getByRole('radio', { name: 'Primary' })).toBeChecked();
		await muscle(page, 'Core').getByRole('radio', { name: 'Secondary' }).check();
		await page.getByRole('button', { name: 'Save' }).click();

		await expect(page.getByRole('heading', { level: 1, name: 'Bear crawl' })).toBeVisible();
		await expect(page).toHaveURL(/\/library\/exercises\/[0-9a-f-]{36}$/);
		await expect(
			page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Exercises' })
		).toHaveAttribute('aria-current', 'page');
		await page.reload();

		await expect(page.getByText('Primary Quads')).toBeVisible();
		await expect(page.getByText('Secondary Core')).toBeVisible();
		await expect(page.getByText('Done on each side')).toBeVisible();
		await expect(page.getByText('Keep the knees low')).toBeVisible();
	}
);

test('renaming an exercise renames its default variation, and Save goes back', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByLabel('Name', { exact: true }).fill('Bell halo');
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(page.getByRole('heading', { level: 1, name: 'Bell halo' })).toBeVisible();
	await expect(page.getByRole('radio', { name: 'Bell halo' })).toBeChecked();
	await page.goBack();
	await expect(page).toHaveURL(/\/library\/exercises$/);
});

test('leaving the form with changes asks first', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();
	await page.getByLabel('Name', { exact: true }).fill('Changed');

	await page.getByRole('button', { name: 'Cancel' }).click();
	const dialog = page.getByRole('dialog', { name: 'Discard your changes?' });
	await expect(dialog).toBeVisible();

	await dialog.getByRole('button', { name: 'Keep editing' }).click();
	await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Changed');

	await page.getByRole('button', { name: 'Cancel' }).click();
	await dialog.getByRole('button', { name: 'Discard' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Halo' })).toBeVisible();
});

test('Back from the form with changes asks with the browser confirm box', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();
	await page.getByLabel('Name', { exact: true }).fill('Changed');

	page.once('dialog', (dialog) => void dialog.dismiss());
	await page.goBack();
	await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Changed');

	page.once('dialog', (dialog) => void dialog.accept());
	await page.goBack();
	await expect(page.getByRole('heading', { level: 1, name: 'Halo' })).toBeVisible();
});

test('delete an exercise after confirming', async ({ page }) => {
	await openExercise(page, 'Snatch');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByRole('button', { name: 'Delete exercise' }).click();
	const dialog = page.getByRole('dialog', { name: 'Delete Snatch?' });
	await expect(dialog).toContainText("This can't be undone.");
	await dialog.getByRole('button', { name: 'Delete' }).click();

	await expect(page).toHaveURL(/\/library\/exercises$/);
	await expect(page.getByRole('list', { name: 'Exercises' }).getByRole('listitem')).toHaveCount(40);
});

test("an exercise or variation a workout uses can't be removed", async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByRole('button', { name: 'Delete exercise' }).click();
	const deleteDialog = page.getByRole('dialog', { name: 'Delete Halo?' });
	await expect(deleteDialog).toContainText(
		"It's used by: 20-minute AMRAP, Swing, squat, halo EMOM."
	);
	await expect(deleteDialog.getByRole('button', { name: 'Delete' })).toHaveCount(0);
	await deleteDialog.getByRole('button', { name: 'OK' }).click();

	const squat = page.getByRole('group', { name: 'Squat halo' });
	await squat.locator('summary').click();
	await squat.getByRole('button', { name: 'Remove variation' }).click();
	const removeDialog = page.getByRole('dialog', { name: "Can't remove Squat halo" });
	await expect(removeDialog).toContainText("It's used by: 20-minute AMRAP.");
	await removeDialog.getByRole('button', { name: 'OK' }).click();
	await expect(squat).toBeVisible();
});

test('add a variation, make it the default, and remove another', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByRole('button', { name: 'Add variation' }).click();
	await expect(page.getByLabel('Variation name').last()).toBeFocused();
	await page.keyboard.type('Halo with pause');

	const added = page.getByRole('group', { name: 'Halo with pause' });
	await added.getByLabel('Default').check();
	await added.getByLabel('Done on each side').check();
	await added.getByRole('button', { name: 'Add tip' }).click();
	await added.getByLabel('Tip 1', { exact: true }).fill('Pause behind the head');
	await added
		.getByRole('radiogroup', { name: 'Core' })
		.getByRole('radio', { name: 'Primary' })
		.check();
	await expect(added).toContainText('Trains shoulders and core, plus grip');

	const kneeling = page.getByRole('group', { name: 'Kneeling halo', exact: true });
	await kneeling.locator('summary').click();
	await kneeling.getByRole('button', { name: 'Remove variation' }).click();
	await expect(kneeling).toHaveCount(0);
	await page.getByRole('button', { name: 'Save' }).click();

	const variations = page.getByRole('radiogroup', { name: 'Variation' });
	await expect(variations.getByRole('radio')).toHaveCount(4);
	await expect(variations).not.toContainText('Kneeling halo');
	await expect(variations.getByRole('radio', { name: 'Halo with pause' })).toBeChecked();
	await expect(page.getByText('Done on each side')).toBeVisible();
	await expect(page.getByText('Primary Shoulders, Core')).toBeVisible();
	await expect(page.getByText('Pause behind the head')).toBeVisible();

	await variations.getByRole('radio', { name: 'Halo', exact: true }).check();
	await expect(page.getByText('Primary Shoulders', { exact: true })).toBeVisible();
	await expect(page.getByText('Pause behind the head')).toBeHidden();
});

test('the default variation has no Remove button', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	const standard = page.getByRole('group', { name: 'Halo', exact: true });
	await standard.locator('summary').click();
	await expect(standard.getByLabel('Default')).toBeChecked();
	await expect(standard.getByRole('button', { name: 'Remove variation' })).toHaveCount(0);

	const squat = page.getByRole('group', { name: 'Squat halo' });
	await squat.locator('summary').click();
	await squat.getByLabel('Default').check();
	await expect(squat.getByRole('button', { name: 'Remove variation' })).toHaveCount(0);
	await standard.locator('summary').click();
	await expect(standard.getByRole('button', { name: 'Remove variation' })).toBeVisible();
});
