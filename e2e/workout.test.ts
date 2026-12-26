import { expect, test, type Locator, type Page } from '@playwright/test';
import { savedSessions } from './savedSessions';

const T0 = new Date('2026-01-05T08:00:00');

/** Opens a workout with the page clock frozen: time only moves on `page.clock.runFor`. */
async function openWorkout(page: Page, id: string, time = T0): Promise<void> {
	await page.clock.install({ time });
	await page.goto(`/workout/${id}`);
	await page.clock.pauseAt(new Date(time.getTime() + 60_000));
}

/**
 * The timer column: from lg up, the workout plan beside it repeats the exercise names.
 * An exercise reads like "16 Goblet squat ×10": the number is on the kettlebell drawn before it.
 */
function timer(page: Page): Locator {
	return page.getByRole('region', { name: 'Timer' });
}

async function startWorkout(page: Page): Promise<void> {
	await page.getByRole('button', { name: 'Start' }).click();
}

test(
	'the EMOM timer counts down the prep, then the first minute',
	{ tag: '@mobile' },
	async ({ page }) => {
		await openWorkout(page, 'sample-emom');

		await expect(page.getByText("You'll need 12, 16 and 24 kg")).toBeVisible();
		await expect(page.getByRole('list', { name: 'Exercises' }).getByRole('listitem')).toHaveText([
			'24 Two-hand swing ×15',
			'16 Goblet squat ×10',
			'12 Halo ×5 / side'
		]);

		await startWorkout(page);
		await expect(page.getByText('Get ready')).toBeVisible();
		await expect(page.getByLabel('Time left: 00:10')).toBeVisible();
		await expect(timer(page)).toContainText('Up next 24 Two-hand swing ×15');
		await page.clock.runFor(11_500);

		await expect(page.getByText('Minute 1 / 9')).toBeVisible();
		await expect(page.getByLabel('Time left: 00:59')).toBeVisible();
		await expect(timer(page)).toContainText('24 Two-hand swing ×15');
		await expect(timer(page)).toContainText('Next 16 Goblet squat ×10');
	}
);

test('a Tabata numbers its work blocks and shows the next exercise during rest', async ({
	page
}) => {
	await openWorkout(page, 'sample-tabata');
	await startWorkout(page);
	await page.clock.runFor(11_500);

	await expect(page.getByText('Work 1 / 8')).toBeVisible();
	await expect(page.getByLabel('Time left: 00:19')).toBeVisible();
	await expect(timer(page)).toContainText('16 Two-hand swing ×10');
	await expect(page.getByRole('main')).toHaveClass(/bg-success/);

	await page.clock.runFor(20_000);

	await expect(page.getByText('Rest', { exact: true })).toBeVisible();
	await expect(page.getByLabel('Time left: 00:09')).toBeVisible();
	await expect(timer(page)).toContainText('Up next 16 Two-hand swing ×10');
	await expect(page.getByRole('main')).toHaveClass(/bg-info/);

	await page.clock.runFor(10_000);

	await expect(page.getByText('Work 2 / 8')).toBeVisible();
});

test('a per-side hold shows its side and tips, and "Switch side" for 2 s', async ({ page }) => {
	await openWorkout(page, 'sample-mobility');
	await startWorkout(page);
	await page.clock.runFor(11_500);

	await expect(page.getByText('Left side')).toBeVisible();
	await expect(timer(page).getByText('Couch stretch 60 s / side', { exact: true })).toBeVisible();
	await expect(page.getByRole('list', { name: 'Tips' }).getByRole('listitem')).toHaveText([
		'Squeeze the glute of the back leg',
		'Breathe slowly'
	]);
	await expect(timer(page)).toContainText('Next Pigeon 45 s / side');

	await page.clock.runFor(59_000);
	await expect(page.getByText('Switch side')).toBeVisible();
	await expect(page.getByText('Left side')).toBeHidden();

	await page.clock.runFor(2_000);
	await expect(page.getByText('Right side')).toBeVisible();
	await expect(page.getByText('Switch side')).toBeHidden();
});

test('on a large screen the workout plan marks the running block and the next one', async ({
	page
}) => {
	await openWorkout(page, 'sample-tabata');
	await startWorkout(page);
	await page.clock.runFor(11_500);

	const blocks = page.getByRole('complementary', { name: 'Workout plan' }).getByRole('listitem');
	await expect(blocks).toHaveCount(8);
	await expect(blocks.nth(0)).toHaveAttribute('aria-current', 'step');
	await expect(blocks.nth(1)).toHaveText('00:30 16 Two-hand swing ×10');

	await page.clock.runFor(20_000);
	await expect(blocks.nth(0)).not.toHaveAttribute('aria-current');
	await expect(blocks.nth(1)).toContainText('Up next');

	await page.clock.runFor(10_000);
	await expect(blocks.nth(1)).toHaveAttribute('aria-current', 'step');
});

test('pausing holds the clock, and resuming carries on from the same time', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await page.clock.runFor(11_500);
	await expect(page.getByLabel('Time left: 00:59')).toBeVisible();

	await page.getByRole('button', { name: 'Pause' }).click();
	await page.clock.runFor(30_000);

	await expect(page.getByText('Paused')).toBeVisible();
	await expect(page.getByLabel('Time left: 00:59')).toBeVisible();
	await expect(page.getByRole('main')).not.toHaveClass(/bg-success/);

	await page.getByRole('button', { name: 'Resume' }).click();
	await page.clock.runFor(1_000);

	await expect(page.getByText('Paused')).toBeHidden();
	await expect(page.getByLabel('Time left: 00:58')).toBeVisible();
});

test('skip forward and back move between minutes', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await page.clock.runFor(15_000);
	await expect(page.getByText('Minute 1 / 9')).toBeVisible();

	await page.getByRole('button', { name: 'Skip forward' }).click();
	await expect(page.getByText('Minute 2 / 9')).toBeVisible();

	await page.clock.runFor(5_000);
	await page.getByRole('button', { name: 'Skip back' }).click();
	await expect(page.getByText('Minute 2 / 9')).toBeVisible();
	await expect(page.getByLabel('Time left: 01:00')).toBeVisible();

	// Skipping past the last minute completes the workout.
	for (let minute = 2; minute <= 9; minute++) {
		await page.getByRole('button', { name: 'Skip forward' }).click();
	}
	await page.clock.runFor(1_000);
	await expect(page.getByText('Done', { exact: true })).toBeVisible();
	await expect
		.poll(() => savedSessions(page))
		.toMatchObject([{ status: 'completed', result: { completedIntervals: 0 } }]);
	await expect(page.getByText('0 of 9 intervals')).toBeVisible();
});

test('ending asks for confirmation, shows the total time and adds it to History', async ({
	page
}) => {
	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await page.clock.runFor(20_000);

	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'Keep going' }).click();
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(page.getByText('Minute 1 / 9')).toBeVisible();

	await page.clock.runFor(10_000);
	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();

	await expect(page.getByText('Done', { exact: true })).toBeVisible();
	await expect(page.getByText('Total time 00:30')).toBeVisible();

	// Navigating waits on timers, which the frozen clock would hold back.
	await page.clock.resume();
	await page.getByRole('link', { name: 'Back to home' }).click();
	await page.getByRole('link', { name: 'History' }).click();

	const session = page.getByRole('region', { name: 'This week' }).getByRole('listitem');
	await expect(session).toContainText('Swing, squat, halo EMOM');
	await expect(session).toContainText('0 of 9 intervals');
	await expect(session).toContainText('00:30');
	await expect(session).toContainText('Ended early');

	// Home counts it, starts a streak, and offers that workout first.
	await page.getByRole('link', { name: 'Home' }).click();
	const training = page.getByRole('region', { name: 'Training' });
	await expect(training).toContainText('1 session and 1 minute this week.');
	await expect(training).toContainText('1-week streak.');
	const first = page
		.getByRole('list', { name: 'Suggested workouts' })
		.getByRole('listitem')
		.first();
	await expect(first).toContainText('Swing, squat, halo EMOM');
	await expect(first).toContainText('Last on Mon 5 January: 0 of 9 intervals');

	await page.getByRole('link', { name: 'History' }).click();
	await session.getByRole('link').click();
	await expect(page.getByRole('heading', { name: 'Swing, squat, halo EMOM' })).toBeVisible();
	await expect(page.getByText('0 of 9 intervals')).toBeVisible();
	await expect(page.getByRole('list', { name: 'Exercises' })).toContainText(
		'24 Two-hand swing ×15'
	);
	await expect(page.getByRole('list', { name: 'Round durations' })).toBeHidden();
});

test('an AMRAP counts rounds with their durations, and undo removes the last one', async ({
	page
}) => {
	await openWorkout(page, 'sample-amrap');
	await startWorkout(page);

	const roundDone = page.getByRole('button', { name: 'Round done' });
	await expect(roundDone).toBeHidden();
	await expect(page.getByRole('button', { name: 'Skip back' })).toBeHidden();

	// Skipping the prep lands exactly on the start of the work, so the round durations are whole numbers.
	await page.getByRole('button', { name: 'Skip forward' }).click();
	await expect(page.getByText('Rounds 0')).toBeVisible();
	await expect(page.getByLabel(/^Time left: (20:00|19:5\d)$/)).toBeVisible();
	await expect(
		page.getByRole('list', { name: 'Round exercises' }).getByRole('listitem')
	).toHaveText([
		'16 One-arm swing ×10 / side',
		'16 Goblet squat ×10',
		'12 Squat halo ×6',
		'Push-up ×10',
		'Pull-up ×4'
	]);
	await expect(page.getByRole('button', { name: 'Skip forward' })).toBeHidden();
	await expect(page.getByRole('button', { name: 'Undo round' })).toBeDisabled();

	await page.clock.runFor(60_000);
	await roundDone.click();
	await roundDone.click();
	await expect(page.getByText('Rounds 1')).toBeVisible();
	await expect(page.getByText('Last 01:00, average 01:00')).toBeVisible();

	await page.clock.runFor(30_000);
	await roundDone.click();
	await expect(page.getByText('Rounds 2')).toBeVisible();
	await expect(page.getByText('Last 00:30, average 00:45')).toBeVisible();

	await page.getByRole('button', { name: 'Pause' }).click();
	await expect(roundDone).toBeDisabled();

	await page.getByRole('button', { name: 'Undo round' }).click();
	await expect(page.getByText('Rounds 1')).toBeVisible();
	await expect(page.getByText('Last 01:00, average 01:00')).toBeVisible();

	await page.keyboard.press('p');
	await expect(page.getByText('Paused')).toBeHidden();
	await page.keyboard.press('Space');
	await expect(page.getByText('Rounds 2')).toBeVisible();
	await page.keyboard.press('z');
	await expect(page.getByText('Rounds 1')).toBeVisible();
});

test('the AMRAP summary shows the rounds, and your changes update the saved session', async ({
	page
}) => {
	await openWorkout(page, 'sample-amrap');
	await startWorkout(page);
	await page.getByRole('button', { name: 'Skip forward' }).click();

	const roundDone = page.getByRole('button', { name: 'Round done' });
	for (const durationMs of [60_000, 30_000, 45_000]) {
		await page.clock.runFor(durationMs);
		await roundDone.click();
	}
	// The unfinished last round has no duration: it only counts as extra reps.
	await page.clock.runFor(20_000);
	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();

	await expect(page.getByText('3 rounds', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Increase Extra reps' }).click();
	await page.getByRole('button', { name: 'Increase Extra reps' }).click();
	await expect(page.getByText('3 rounds + 2 reps')).toBeVisible();

	const durations = page.getByRole('list', { name: 'Round durations' }).getByRole('listitem');
	await expect(durations).toHaveText([
		/Round 1\s*slowest\s*01:00/,
		/Round 2\s*fastest\s*00:30/,
		/Round 3\s*00:45/
	]);

	await page.getByRole('button', { name: '4', exact: true }).click();
	await page.getByRole('textbox', { name: 'Notes' }).fill('Grip gave out');
	await page.getByText('Change loads').click();
	await page.getByRole('button', { name: 'Increase Goblet squat (kg)' }).click();
	await expect(page.getByText('Saved', { exact: true })).toBeVisible();
	await expect
		.poll(() => savedSessions(page))
		.toMatchObject([
			{
				rpe: 4,
				notes: 'Grip gave out',
				result: { extraReps: 2 },
				played: {
					items: expect.arrayContaining([
						expect.objectContaining({ variationName: 'Goblet squat', loadKg: 18 })
					])
				}
			}
		]);

	// The same session, opened again from History: still complete, and still editable.
	await page.clock.resume();
	await page.getByRole('link', { name: 'Back to home' }).click();
	await page.getByRole('link', { name: 'History' }).click();
	await page.getByRole('region', { name: 'This week' }).getByRole('link').click();

	await expect(page.getByText('3 rounds + 2 reps')).toBeVisible();
	await expect(durations).toHaveCount(3);
	await expect(page.getByRole('textbox', { name: 'Notes' })).toHaveValue('Grip gave out');
	await page.getByRole('button', { name: '2', exact: true }).click();
	await expect.poll(() => savedSessions(page)).toMatchObject([{ rpe: 2 }]);

	await page.getByRole('button', { name: 'Delete session' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
	await expect(page).toHaveURL('/history');
	await expect(page.getByText('No sessions yet')).toBeVisible();
	expect(await savedSessions(page)).toEqual([]);
});

test('a heavier EMOM than last time shows a new personal record, also in History, with its progress and stats', async ({
	page
}) => {
	const record = page.getByText('New personal record');

	for (const hoursLater of [0, 1]) {
		await openWorkout(page, 'sample-emom', new Date(T0.getTime() + hoursLater * 3_600_000));
		await startWorkout(page);
		await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
		// The 10 s prep and 9 minutes, without a skip: skipped minutes can't make a record.
		await page.clock.fastForward(550_000);
		await page.clock.runFor(1_000);
		await expect(page.getByText('Done', { exact: true })).toBeVisible();
		await expect(page.getByText('Saved', { exact: true })).toBeVisible();
		// The first session sets the bar; the second matches it until a load goes up.
		await expect(record).toBeHidden();
	}

	await page.getByText('Change loads').click();
	await page.getByRole('button', { name: 'Increase Goblet squat (kg)' }).click();
	await expect(record).toBeVisible();

	await page.clock.resume();
	await page.getByRole('link', { name: 'Back to home' }).click();
	await page.getByRole('link', { name: 'History' }).click();
	await page.getByRole('region', { name: 'This week' }).getByRole('link').first().click();
	await expect(page.getByText('Change loads')).toBeVisible();
	await expect(record).toBeVisible();

	const volume = page.getByRole('group', { name: 'Volume, in kg' });
	await volume.getByText('Show data').click();
	await expect(volume.getByRole('row')).toHaveCount(3);
	await expect(volume.getByRole('row').last()).toContainText('kg');

	await page.getByRole('link', { name: 'Stats' }).click();
	const weekly = page.getByRole('group', { name: 'Volume per week, in kg' });
	await weekly.getByText('Show data').click();
	await expect(weekly.getByRole('row')).toHaveCount(13);
	await expect(weekly.getByRole('row').last()).toHaveText(/^5 Jan\s*[1-9][\d,]* kg$/);
	await expect(page.getByRole('list', { name: 'Top exercises' })).toContainText('Goblet squat');

	// Two EMOMs of 9 minutes over 3 exercises: 6 sets of squats and 6 of swings.
	const muscles = page.getByRole('region', { name: 'Muscle groups' });
	await expect(muscles.getByRole('listitem').filter({ hasText: 'Glutes' })).toContainText(
		'12 sets'
	);
	await muscles.getByRole('button', { name: 'Previous week' }).click();
	await expect(muscles.getByText('Last week')).toBeVisible();
	await expect(muscles.getByText('No sets in this week.')).toBeVisible();

	// A session ended early isn't on the chart, but its page still shows the others.
	await openWorkout(page, 'sample-emom', new Date(T0.getTime() + 2 * 3_600_000));
	await startWorkout(page);
	await page.clock.runFor(20_000);
	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();
	await expect(page.getByText('Saved', { exact: true })).toBeVisible();
	await page.clock.resume();
	await page.getByRole('link', { name: 'Back to home' }).click();
	await page.getByRole('link', { name: 'History' }).click();
	await page.getByRole('region', { name: 'This week' }).getByRole('link').first().click();
	await expect(page.getByText('Ended early')).toBeVisible();
	await expect(volume).toBeVisible();
});

test('holding a Stepper button repeats faster and faster, and stops at the minimum', async ({
	page
}) => {
	await openWorkout(page, 'sample-amrap');
	await startWorkout(page);
	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();

	// 400 ms before the first repeat, then every 150 ms, then every 60 ms after 1.5 s.
	await page.getByRole('button', { name: 'Increase Extra reps' }).hover();
	await page.mouse.down();
	await page.clock.runFor(1_720);
	await page.mouse.up();
	await expect(page.getByText('0 rounds + 12 reps')).toBeVisible();

	// Releasing stops the repeat.
	await page.clock.runFor(1_000);
	await expect(page.getByText('0 rounds + 12 reps')).toBeVisible();

	const decrease = page.getByRole('button', { name: 'Decrease Extra reps' });
	await decrease.hover();
	await page.mouse.down();
	await page.clock.runFor(5_000);
	await page.mouse.up();
	await expect(page.getByText('0 rounds', { exact: true })).toBeVisible();
	await expect(decrease).toBeDisabled();
});

test('Space starts, pauses and resumes; the arrows skip; M mutes', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	const pause = page.getByRole('button', { name: 'Pause' });
	// Like startWorkout: a key pressed before hydration does nothing, so retry until it takes.
	await expect(async () => {
		if (!(await pause.isVisible())) await page.keyboard.press('Space');
		await expect(pause).toBeVisible({ timeout: 2_000 });
	}).toPass();

	await page.clock.runFor(15_000);
	await expect(page.getByText('Minute 1 / 9')).toBeVisible();

	await page.keyboard.press('Space');
	await expect(page.getByText('Paused')).toBeVisible();
	await page.keyboard.press('Space');
	await expect(page.getByText('Paused')).toBeHidden();

	await page.keyboard.press('ArrowRight');
	await expect(page.getByText('Minute 2 / 9')).toBeVisible();
	await page.keyboard.press('ArrowLeft');
	await expect(page.getByText('Minute 1 / 9')).toBeVisible();

	await page.keyboard.press('m');
	await page.getByRole('button', { name: 'Unmute' }).click();
	await expect(page.getByRole('button', { name: 'Mute', exact: true })).toBeVisible();
});

test('Space on a focused button pauses once, without pressing the button too', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await page.clock.runFor(15_000);

	await page.getByRole('button', { name: 'Skip forward' }).click();
	await expect(page.getByText('Minute 2 / 9')).toBeVisible();

	await page.keyboard.press('Space');
	await expect(page.getByText('Paused')).toBeVisible();
	await expect(page.getByText('Minute 2 / 9')).toBeVisible();
});

test('? lists the shortcuts, and keys do nothing while a dialog is open', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	await startWorkout(page);

	await page.keyboard.press('?');
	const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(dialog).toBeVisible();
	await expect(dialog).toContainText('Pause or resume');

	await page.keyboard.press('p');
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(page.getByText('Paused')).toBeHidden();

	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.keyboard.press('p');
	await expect(page.getByRole('dialog', { name: 'End the workout?' })).toBeVisible();
	await expect(page.getByText('Paused')).toBeHidden();
});

test('the fullscreen button and F toggle fullscreen', async ({ page }) => {
	await openWorkout(page, 'sample-emom');
	const isFullscreen = () => page.evaluate(() => document.fullscreenElement !== null);

	await page.getByRole('button', { name: 'Fullscreen' }).click();
	await expect(page.getByRole('button', { name: 'Exit fullscreen' })).toBeVisible();
	expect(await isFullscreen()).toBe(true);

	await page.keyboard.press('f');
	await expect(page.getByRole('button', { name: 'Fullscreen', exact: true })).toBeVisible();
	expect(await isFullscreen()).toBe(false);
});

test('"go" flashes the screen for a moment and vibrates the phone', async ({ page }) => {
	await page.addInitScript(() => {
		const patterns: number[][] = [];
		Object.assign(window, { vibrations: patterns });
		Object.defineProperty(navigator, 'vibrate', {
			value: (pattern: number[]) => patterns.push(pattern)
		});
	});
	const vibrations = () => page.evaluate(() => (window as { vibrations?: number[][] }).vibrations);
	const flash = page.locator('[data-alert-flash]');

	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await page.clock.runFor(9_900);
	await expect(flash).toBeHidden();

	await page.clock.runFor(200);
	await expect(flash).toBeVisible();
	await expect.poll(vibrations).toEqual([[200]]);

	await page.clock.runFor(400);
	await expect(flash).toBeHidden();
});

test('the screen is kept awake from Start until the workout ends', async ({ page }) => {
	await page.addInitScript(() => {
		const calls: string[] = [];
		Object.assign(window, { wakeLockCalls: calls });
		Object.defineProperty(navigator, 'wakeLock', {
			value: {
				request: async () => {
					calls.push('request');
					return { released: false, release: async () => void calls.push('release') };
				}
			}
		});
	});
	const wakeLockCalls = () =>
		page.evaluate(() => (window as { wakeLockCalls?: string[] }).wakeLockCalls);

	await openWorkout(page, 'sample-emom');
	await startWorkout(page);
	await expect.poll(wakeLockCalls).toEqual(['request']);
	await expect(page.getByText('Keep your screen on')).toBeHidden();

	await page.getByRole('button', { name: 'End', exact: true }).click();
	await page.getByRole('button', { name: 'End workout' }).click();
	await expect.poll(wakeLockCalls).toEqual(['request', 'release']);
});

test('a browser without a wake lock shows the keep-your-screen-on hint', async ({ page }) => {
	await page.addInitScript(() => {
		delete (Navigator.prototype as { wakeLock?: unknown }).wakeLock;
	});

	await openWorkout(page, 'sample-emom');
	await startWorkout(page);

	await expect(page.getByText('Keep your screen on')).toBeVisible();
});

test('going back mid-workout asks first, and stays when you cancel', async ({ page }) => {
	// Wait for hydration, so the link is a SvelteKit navigation and Back stays inside the app.
	await page.goto('/workouts', { waitUntil: 'networkidle' });
	await page.getByRole('link', { name: 'Play Swing, squat, halo EMOM' }).click();
	await startWorkout(page);

	page.once('dialog', (dialog) => dialog.dismiss());
	await page.goBack();
	await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();

	page.once('dialog', (dialog) => dialog.accept());
	await page.goBack();
	await expect(page.getByRole('heading', { level: 1, name: 'Workouts' })).toBeVisible();
});
