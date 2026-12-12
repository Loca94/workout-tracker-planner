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

test('create an exercise; it is still there after a reload', async ({ page }) => {
	await page.goto('/library/exercises');
	await expect(page.getByRole('list', { name: 'Exercises' })).toBeVisible();
	await page.getByRole('link', { name: 'New exercise' }).click();

	await page.getByLabel('Name').fill('Bear crawl');
	await page.getByRole('radiogroup', { name: 'Category' }).getByText('Bodyweight').click();
	await page.getByLabel('Done on each side').check();
	await page.getByLabel('How to').fill('Crawl on hands and feet, knees just off the floor.');
	await page.getByRole('button', { name: 'Add tip' }).click();
	await page.getByLabel('Tip 1', { exact: true }).fill('Keep the knees low');
	await muscle(page, 'Quads').getByText('Primary').click();
	await muscle(page, 'Core').getByText('Secondary').click();
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(page.getByRole('heading', { level: 1, name: 'Bear crawl' })).toBeVisible();
	await expect(page).toHaveURL(/\/library\/exercises\/[0-9a-f-]{36}$/);
	await expect(page.getByRole('link', { name: 'Exercises', exact: true })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await page.reload();

	await expect(page.getByText('Primary: Quads')).toBeVisible();
	await expect(page.getByText('Secondary: Core')).toBeVisible();
	await expect(page.getByText('Keep the knees low')).toBeVisible();
	await expect(page.getByRole('list', { name: 'Variations' })).toHaveText(
		/Bear crawl\s*· default\s*· each side/
	);
});

test('renaming an exercise renames its default variation, and Save goes back', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByLabel('Name').fill('Bell halo');
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(page.getByRole('heading', { level: 1, name: 'Bell halo' })).toBeVisible();
	await expect(
		page.getByRole('list', { name: 'Variations' }).getByRole('listitem').first()
	).toContainText('Bell halo');
	await page.goBack();
	await expect(page).toHaveURL(/\/library\/exercises$/);
});

test('leaving the form with changes asks first', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();
	await page.getByLabel('Name').fill('Changed');

	await page.getByRole('button', { name: 'Cancel' }).click();
	const dialog = page.getByRole('dialog', { name: 'Discard your changes?' });
	await expect(dialog).toBeVisible();

	await dialog.getByRole('button', { name: 'Keep editing' }).click();
	await expect(page.getByLabel('Name')).toHaveValue('Changed');

	await page.getByRole('button', { name: 'Cancel' }).click();
	await dialog.getByRole('button', { name: 'Discard' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Halo' })).toBeVisible();
});

test('Back from the form with changes asks with the browser confirm box', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();
	await page.getByLabel('Name').fill('Changed');

	page.once('dialog', (dialog) => void dialog.dismiss());
	await page.goBack();
	await expect(page.getByLabel('Name')).toHaveValue('Changed');

	page.once('dialog', (dialog) => void dialog.accept());
	await page.goBack();
	await expect(page.getByRole('heading', { level: 1, name: 'Halo' })).toBeVisible();
});

test('delete an exercise after confirming', async ({ page }) => {
	await openExercise(page, 'Halo');
	await page.getByRole('link', { name: 'Edit' }).click();

	await page.getByRole('button', { name: 'Delete exercise' }).click();
	const dialog = page.getByRole('dialog', { name: 'Delete Halo?' });
	await expect(dialog).toContainText("This can't be undone.");
	await dialog.getByRole('button', { name: 'Delete' }).click();

	await expect(page).toHaveURL(/\/library\/exercises$/);
	await expect(page.getByRole('list', { name: 'Exercises' }).getByRole('listitem')).toHaveCount(40);
});
