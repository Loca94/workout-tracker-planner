import { expect, test, type Locator, type Page } from '@playwright/test';

function exercises(page: Page): Locator {
	return page.getByRole('list', { name: 'Exercises' }).getByRole('listitem');
}

function names(page: Page): Locator {
	return exercises(page).locator('p.font-semibold');
}

function muscles(page: Page): Locator {
	return page.locator('summary').filter({ hasText: 'Muscles' });
}

async function openLibrary(page: Page): Promise<void> {
	await page.goto('/library/exercises');
	await expect(exercises(page).first()).toBeVisible();
}

test('the Exercises tab lists the starter exercises A to Z', async ({ page }) => {
	await page.goto('/workouts');
	await page
		.getByRole('navigation', { name: 'Main' })
		.getByRole('link', { name: 'Exercises' })
		.click();

	await expect(exercises(page)).toHaveCount(41);
	await expect(names(page).first()).toHaveText('90/90');
	await expect(
		exercises(page).filter({ has: page.getByText('Halo', { exact: true }) })
	).toContainText('Kettlebell · 4 variations · Shoulders');
});

test('searching "halo" lists Halo and every combo with a halo', async ({ page }) => {
	await openLibrary(page);

	await page.getByRole('searchbox', { name: 'Search exercises' }).fill('halo');

	await expect(names(page)).toHaveText([
		'Halo',
		'Halo + squat + thruster',
		'Kneeling halo + extension'
	]);
});

test('chips filter the list, and the URL keeps them across a reload', async ({ page }) => {
	await openLibrary(page);

	await page
		.getByRole('group', { name: 'Category' })
		.getByRole('button', { name: 'Mobility' })
		.click();
	await muscles(page).click();
	await page
		.getByRole('group', { name: 'Muscle group' })
		.getByRole('button', { name: 'Calves' })
		.click();

	await expect(names(page)).toHaveText(['Deep squat', 'Forward fold']);
	await expect(page).toHaveURL(/\?category=mobility&muscle=calves$/);

	await page.reload();

	await expect(names(page)).toHaveText(['Deep squat', 'Forward fold']);
	await expect(muscles(page)).toHaveText('Muscles · 1');
	await muscles(page).click();
	await expect(page.getByRole('button', { name: 'Calves' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('Clear filters shows every exercise again', async ({ page }) => {
	await page.goto('/library/exercises?q=zzz');

	await expect(page.getByText('No exercises match.')).toBeVisible();
	await expect(page.getByText('0 exercises', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Clear filters' }).click();

	await expect(exercises(page)).toHaveCount(41);
	await expect(page.getByText('41 exercises', { exact: true })).toBeVisible();
	await expect(page).toHaveURL(/\/library\/exercises$/);
});
