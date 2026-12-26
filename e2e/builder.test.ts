import { expect, test, type Locator, type Page } from '@playwright/test';

function card(page: Page, name: string): Locator {
	return page
		.getByRole('list', { name: 'Workouts' })
		.getByRole('listitem')
		.filter({ has: page.getByText(name, { exact: true }) });
}

async function openEditor(page: Page, name: string): Promise<void> {
	await page.getByRole('link', { name: `Edit ${name}` }).click();
}

// The list comes from the database, so its links only show once the page has hydrated.
async function openBuilder(page: Page, name: string): Promise<void> {
	await page.goto('/workouts');
	await openEditor(page, name);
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

	await expect(page).toHaveURL('/workouts');
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals with 1 exercise 02:20');

	await page.reload();
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals with 1 exercise 02:20');
});

test('rename a workout and change its EMOM; the total follows the settings', async ({ page }) => {
	await openBuilder(page, 'Swing, squat, halo EMOM');

	await expect(page.getByText('9 × 01:00 = 09:00')).toBeVisible();
	await page.getByRole('button', { name: 'Increase Interval (seconds)' }).click();
	await page.getByRole('button', { name: 'Increase Intervals' }).click();
	await expect(page.getByText('10 × 01:05 = 10:50')).toBeVisible();

	await page.getByLabel('Name', { exact: true }).fill('Legs EMOM');
	await page.getByRole('button', { name: 'Save' }).click();

	await expect(card(page, 'Legs EMOM')).toContainText('EMOM with 3 exercises 10:50');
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

	await expect(card(page, '20-minute AMRAP')).toContainText('EMOM with 5 exercises 10:00');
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

test('a workout made only of holds has no work time, but has rounds', async ({ page }) => {
	await openBuilder(page, 'Hip mobility flow');
	await expect(stepper(page, 'Rest (seconds)')).toBeVisible();
	await expect(stepper(page, 'Work (seconds)')).toBeHidden();
	await expect(stepper(page, 'Rounds').getByRole('status')).toHaveText('1');

	await page.goto('/workouts');
	await openEditor(page, 'Swing Tabata');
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
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals with 1 exercise 04:25');
});

test('Cancel asks before throwing changes away, and leaves at once without any', async ({
	page
}) => {
	await openBuilder(page, 'Swing Tabata');
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page).toHaveURL('/workouts');

	await openEditor(page, 'Swing Tabata');
	await page.getByRole('button', { name: 'Increase Rounds' }).click();
	await page.getByRole('button', { name: 'Cancel' }).click();

	const dialog = page.getByRole('dialog', { name: 'Discard your changes?' });
	await dialog.getByRole('button', { name: 'Keep editing' }).click();
	await expect(dialog).toBeHidden();
	await expect(page).toHaveURL(/\/builder\//);

	await page.getByRole('button', { name: 'Cancel' }).click();
	await dialog.getByRole('button', { name: 'Discard' }).click();
	await expect(page).toHaveURL('/workouts');
	await expect(card(page, 'Swing Tabata')).toContainText('Intervals with 1 exercise 03:50');
});

test('an unknown workout says so', async ({ page }) => {
	await page.goto('/builder/no-such-id');
	await expect(page.getByText("This workout doesn't exist.")).toBeVisible();
});

function rows(page: Page): Locator {
	return page.getByRole('list', { name: 'Exercises' }).getByRole('listitem');
}

// The title is the first line of the summary, which is what opens and closes a row.
async function openRow(row: Locator): Promise<void> {
	await row.locator('summary').click();
}

test(
	'change a row’s variation, reps and load; they are kept after a reload',
	{ tag: '@mobile' },
	async ({ page }) => {
		await openBuilder(page, 'Swing Tabata');
		const row = rows(page).first();
		const summary = row.locator('summary');
		await expect(summary).toContainText('Two-hand swing ×10');
		await expect(summary.getByRole('img', { name: '16 kg' })).toBeVisible();
		await openRow(row);
		await expect(row.getByLabel('Done on each side')).not.toBeChecked();

		await row.getByLabel('Variation').selectOption({ label: 'One-arm swing' });
		await expect(row.getByLabel('Done on each side')).toBeChecked();
		await row.getByRole('button', { name: 'Increase Reps' }).click();
		await row.getByRole('button', { name: 'Increase Load (kg)' }).click();
		await page.getByRole('button', { name: 'Save' }).click();
		await expect(page).toHaveURL('/workouts');

		await openEditor(page, 'Swing Tabata');
		await expect(summary).toContainText('One-arm swing ×11 / side');
		await expect(summary.getByRole('img', { name: '18 kg' })).toBeVisible();
		await openRow(row);
		await expect(row.getByLabel('Variation')).toHaveValue('one-arm-swing');
		await expect(row.getByRole('group', { name: 'Reps' }).getByRole('status')).toHaveText('11');
		await expect(row.getByRole('group', { name: 'Load (kg)' }).getByRole('status')).toHaveText(
			'18'
		);
		await expect(row.getByLabel('Done on each side')).toBeChecked();
	}
);

test('move, duplicate and remove rows; a workout without any can’t be saved', async ({ page }) => {
	await openBuilder(page, 'Swing, squat, halo EMOM');
	await expect(rows(page)).toHaveCount(3);

	await openRow(rows(page).nth(1));
	await openRow(rows(page).first());
	await expect(rows(page).nth(1).getByLabel('Variation')).toBeHidden();

	await expect(page.getByRole('button', { name: 'Move exercise 1 up' })).toBeDisabled();
	await page.getByRole('button', { name: 'Move exercise 1 down' }).click();
	await expect(rows(page).nth(1).getByRole('group', { name: '2. Swing' })).toBeVisible();
	await expect(rows(page).nth(1).getByLabel('Variation')).toBeVisible();
	await page.getByRole('button', { name: 'Move exercise 2 down' }).click();
	await expect(page.getByRole('button', { name: 'Move exercise 3 down' })).toBeDisabled();
	await page.getByRole('button', { name: 'Save' }).click();

	await openEditor(page, 'Swing, squat, halo EMOM');
	await expect(rows(page).nth(2).getByRole('group', { name: '3. Swing' })).toBeVisible();
	await openRow(rows(page).nth(2));
	await page.getByRole('button', { name: 'Move exercise 3 up' }).click();
	await page.getByRole('button', { name: 'Move exercise 2 up' }).click();

	await expect(rows(page).first().getByRole('group', { name: '1. Swing' })).toBeVisible();
	await page.getByRole('button', { name: 'Duplicate exercise 1' }).click();
	await expect(rows(page)).toHaveCount(4);
	await expect(rows(page).nth(1).getByRole('group', { name: '2. Swing' })).toBeVisible();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(card(page, 'Swing, squat, halo EMOM')).toContainText('4 exercises');

	await openEditor(page, 'Swing, squat, halo EMOM');
	for (let remaining = 4; remaining > 0; remaining--) {
		await openRow(rows(page).first());
		await page.getByRole('button', { name: 'Remove exercise 1' }).click();
		await expect(rows(page)).toHaveCount(remaining - 1);
	}
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('alert')).toContainText('A workout needs at least one exercise');
});

// A finger on the phone, because only touch shows that the page doesn't scroll instead.
async function drag(page: Page, handle: Locator, distance: number, touch: boolean): Promise<void> {
	await handle.scrollIntoViewIfNeeded();
	const box = (await handle.boundingBox())!;
	const x = box.x + box.width / 2;
	const y = box.y + box.height / 2;
	const steps = 10;

	if (!touch) {
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x, y + distance, { steps });
		await page.mouse.up();
		return;
	}

	const session = await page.context().newCDPSession(page);
	const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchY?: number) =>
		session.send('Input.dispatchTouchEvent', {
			type,
			touchPoints: touchY === undefined ? [] : [{ x, y: touchY }]
		});
	await send('touchStart', y);
	for (let step = 1; step <= steps; step++) await send('touchMove', y + (distance * step) / steps);
	await send('touchEnd');
	await session.detach();
}

test(
	'drag a row by its handle; the new order is saved',
	{ tag: '@mobile' },
	async ({ page, hasTouch }) => {
		await openBuilder(page, 'Swing, squat, halo EMOM');
		const handle = (number: number) =>
			page.getByRole('button', { name: `Drag exercise ${number}` });
		await openRow(rows(page).first());

		await drag(page, handle(1), 300, hasTouch);
		await expect(rows(page).nth(2).getByRole('group', { name: '3. Swing' })).toBeVisible();
		await expect(rows(page).nth(2).getByLabel('Variation')).toBeHidden();

		// Centred, because scrollIntoViewIfNeeded leaves a handle hidden behind the navigation.
		await handle(3).evaluate((button) => button.scrollIntoView({ block: 'center' }));
		const rowHeight = (await rows(page).nth(1).boundingBox())!.height;
		await drag(page, handle(3), -rowHeight, hasTouch);
		await expect(rows(page).nth(1).getByRole('group', { name: '2. Swing' })).toBeVisible();

		await page.getByRole('button', { name: 'Save' }).click();
		await openEditor(page, 'Swing, squat, halo EMOM');
		await expect(rows(page).nth(1).getByRole('group', { name: '2. Swing' })).toBeVisible();
	}
);

async function openNewWorkout(page: Page): Promise<void> {
	await page.goto('/workouts');
	await expect(page.getByRole('link', { name: 'Play Swing Tabata' })).toBeVisible();
	await page.getByRole('link', { name: 'New workout' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'New workout' })).toBeVisible();
}

function sheet(page: Page): Locator {
	return page.getByRole('dialog', { name: 'Add exercises' });
}

async function tick(page: Page, ...names: string[]): Promise<void> {
	for (const name of names) {
		await sheet(page).getByRole('checkbox', { name, exact: true }).check();
	}
}

test(
	'build a workout from ticked exercises, then play it after a reload',
	{ tag: '@mobile' },
	async ({ page }) => {
		await page.clock.install();
		await openNewWorkout(page);
		await expect(page.getByRole('radio', { name: 'EMOM' })).toBeChecked();
		await page.getByLabel('Name', { exact: true }).fill('My complex');

		await page.getByRole('button', { name: 'Add exercises' }).click();
		await expect(sheet(page).getByRole('button', { name: 'Add', exact: true })).toBeDisabled();
		await tick(page, 'Swing', 'Halo', 'Goblet squat');
		await sheet(page).getByRole('button', { name: 'Add 3' }).click();
		await expect(sheet(page)).toBeHidden();

		await expect(rows(page)).toHaveCount(3);
		await expect(rows(page).nth(0).getByRole('group', { name: '1. Swing' })).toBeVisible();
		await expect(rows(page).nth(1).getByRole('group', { name: '2. Halo' })).toBeVisible();
		await expect(rows(page).nth(2).getByRole('group', { name: '3. Goblet squat' })).toBeVisible();
		await expect(page.getByRole('region', { name: 'Muscle balance' })).toContainText('Full body');
		const preview = page.getByRole('region', { name: 'Timeline preview' });
		await expect(preview).toContainText('Total 10:00');
		const faded = preview.locator('[data-faded]');
		await expect(faded).toHaveCount(0);

		const swing = rows(page).first();
		await openRow(swing);
		// Swing has 4 of the 10 minutes, the other two exercises 3 each.
		await expect(faded).toHaveCount(6);
		await page.getByRole('button', { name: 'Increase Intervals' }).click();
		await expect(preview).toContainText('Total 11:00');
		await page.getByRole('button', { name: 'Decrease Intervals' }).click();
		await expect(swing.getByRole('group', { name: 'Reps' }).getByRole('status')).toHaveText('10');
		await expect(swing.getByRole('group', { name: 'Load (kg)' }).getByRole('status')).toHaveText(
			'24'
		);

		const halo = rows(page).nth(1);
		await openRow(halo);
		await halo.getByLabel('Variation').selectOption({ label: 'Squat halo' });

		await page.getByRole('button', { name: 'Save' }).click();
		await expect(page).toHaveURL('/workouts');
		await page.reload();
		await expect(card(page, 'My complex')).toContainText('EMOM with 3 exercises 10:00');

		await page.getByRole('link', { name: 'Play My complex' }).click();
		await page.getByRole('button', { name: 'Start' }).click();
		// Past the get-ready.
		await page.clock.runFor(11_500);

		const timer = page.getByRole('region', { name: 'Timer' });
		await expect(page.getByText('Minute 1 / 10')).toBeVisible();
		await expect(timer).toContainText('24 Two-hand swing ×10');
		await expect(timer).toContainText('Next 12 Squat halo ×10');
	}
);

test('the sheet counts what is already in the workout, and a stretch comes in as a hold', async ({
	page
}) => {
	await openBuilder(page, 'Swing Tabata');
	await page.getByRole('button', { name: 'Add exercises' }).click();

	const swing = sheet(page)
		.getByRole('listitem')
		.filter({ has: page.getByRole('checkbox', { name: 'Swing', exact: true }) });
	await expect(swing).toContainText('×1');
	await expect(swing.getByRole('checkbox')).not.toBeChecked();

	await tick(page, 'Couch stretch');
	await sheet(page).getByRole('button', { name: 'Add 1' }).click();

	const stretch = rows(page).nth(1);
	await openRow(stretch);
	await expect(
		stretch.getByRole('group', { name: 'Hold (seconds)' }).getByRole('status')
	).toHaveText('30');
	await expect(stretch.getByRole('group', { name: 'Load (kg)' }).getByRole('status')).toHaveText(
		'0'
	);
});

test('ticks survive a search, and closing the sheet forgets them', async ({ page }) => {
	await openNewWorkout(page);
	await page.getByRole('button', { name: 'Add exercises' }).click();
	await tick(page, 'Swing');

	await sheet(page).getByLabel('Search exercises').fill('halo');
	await tick(page, 'Halo');
	await expect(sheet(page).getByRole('button', { name: 'Add 2' })).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(sheet(page)).toBeHidden();
	await expect(rows(page)).toHaveCount(0);

	await page.getByRole('button', { name: 'Add exercises' }).click();
	await expect(sheet(page).getByRole('checkbox', { name: 'Swing', exact: true })).not.toBeChecked();
});

test('a new workout without changes is left at once, and can’t be saved without exercises', async ({
	page
}) => {
	await openNewWorkout(page);
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page).toHaveURL('/workouts');

	await page.getByRole('link', { name: 'New workout' }).click();
	await page.getByLabel('Name', { exact: true }).fill('Empty');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('alert')).toContainText('A workout needs at least one exercise');
});
