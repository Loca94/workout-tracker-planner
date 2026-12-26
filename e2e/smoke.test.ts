import { expect, test } from '@playwright/test';

test('home shows training for the week or month, and starts a workout', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	const response = await page.goto('/');

	expect(response?.ok()).toBe(true);
	const training = page.getByRole('region', { name: 'Training' });
	await expect(training).toContainText('this week.');
	await page.getByRole('radio', { name: 'Month' }).check();
	await expect(training).toContainText('this month.');

	await expect(page.getByRole('link', { name: 'Play Swing Tabata' })).toHaveAttribute(
		'href',
		'/workout/sample-tabata'
	);
	expect(errors).toEqual([]);
});

test(
	'navigation sits at the bottom on phones and on the side on desktop',
	{ tag: '@mobile' },
	async ({ page }, testInfo) => {
		await page.goto('/');

		const nav = page.getByRole('navigation', { name: 'Main' });
		await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

		const box = await nav.boundingBox();
		const viewport = page.viewportSize();
		if (!box || !viewport) throw new Error('navigation or viewport has no size');

		if (testInfo.project.name === 'mobile') {
			expect(box.y + box.height).toBeCloseTo(viewport.height, 0);
			expect(box.width).toBeCloseTo(viewport.width, 0);
			// The narrowest common phone: the last item must not be pushed off the side.
			await page.setViewportSize({ width: 320, height: viewport.height });
			await expect(nav.getByRole('link', { name: 'Settings' })).toBeInViewport({ ratio: 1 });
		} else {
			expect(box.x).toBe(0);
			expect(box.height).toBeCloseTo(viewport.height, 0);
		}
	}
);

test('an unknown workout id shows Not found', async ({ page }) => {
	await page.goto('/workout/no-such-workout');

	await expect(page.getByRole('heading', { name: 'Workout not found' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
});
