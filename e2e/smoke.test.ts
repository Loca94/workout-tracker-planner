import { expect, test } from '@playwright/test';

test('home page lists the starter workouts', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	const response = await page.goto('/');

	expect(response?.ok()).toBe(true);
	await expect(page.getByRole('heading', { level: 1, name: 'Workouts' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Play Swing, squat, halo EMOM' })).toHaveAttribute(
		'href',
		'/workout/sample-emom'
	);
	expect(errors).toEqual([]);
});

test('navigation sits at the bottom on phones and on the side on desktop', async ({
	page
}, testInfo) => {
	await page.goto('/');

	const nav = page.getByRole('navigation', { name: 'Main' });
	await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

	const box = await nav.boundingBox();
	const viewport = page.viewportSize();
	if (!box || !viewport) throw new Error('navigation or viewport has no size');

	if (testInfo.project.name === 'mobile') {
		expect(box.y + box.height).toBeCloseTo(viewport.height, 0);
		expect(box.width).toBeCloseTo(viewport.width, 0);
	} else {
		expect(box.x).toBe(0);
		expect(box.height).toBeCloseTo(viewport.height, 0);
	}
});

// The workout page renders in the browser, so the server answers with the app shell.
test('an unknown workout id shows Not found', async ({ page }) => {
	await page.goto('/workout/no-such-workout');

	await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
	await expect(page.getByText('Workout not found')).toBeVisible();
});
