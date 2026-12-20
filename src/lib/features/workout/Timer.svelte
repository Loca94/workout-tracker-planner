<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		Keyboard,
		Maximize,
		Minimize,
		Pause,
		Play,
		SkipBack,
		SkipForward,
		Square,
		Undo2,
		Volume2,
		VolumeOff
	} from '@lucide/svelte';
	import { activeMs } from '#lib/engine/playback.ts';
	import { workStartMs, type SegmentKind, type Timeline } from '#lib/engine/timeline.ts';
	import { formatClock } from '#lib/format/clock.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { loadsLabel } from '#lib/format/loadsLabel.ts';
	import type { ActiveSession } from '#lib/model/activeSession.ts';
	import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Kbd from '#lib/ui/Kbd.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import { amrapSummary } from './amrapSummary';
	import { Fullscreen } from './fullscreen.svelte';
	import { planFocus, planRows } from './planRows';
	import { Session } from './session.svelte';
	import { shortcutAction, type ShortcutAction } from './shortcutAction';
	import { timerView } from './timerView';

	type Props = {
		enriched: EnrichedWorkout;
		timeline: Timeline;
		saved?: ActiveSession;
		ondiscard: () => void;
	};

	let { enriched, timeline, saved, ondiscard }: Props = $props();

	// The page wraps this component in {#key}, so new data gets a new Timer.
	// svelte-ignore state_referenced_locally
	const session = new Session(enriched, timeline, saved);
	const fullscreen = new Fullscreen();

	const view = $derived(timerView(enriched, timeline, session.position));
	const status = $derived(session.status);
	const inProgress = $derived(status === 'running' || status === 'paused');
	const totalTime = $derived(formatClock(activeMs(session.playback, session.now)));

	const amrap = $derived(enriched.workout.mode === 'amrap');
	const countingRounds = $derived(amrap && view.kind === 'work');
	const rounds = $derived(session.rounds);
	// In an AMRAP, skipping inside the work would only end it early or break the round durations.
	const canSkipBack = $derived(!amrap);
	const canSkipForward = $derived(!amrap || view.kind === 'prep');
	const summary = $derived(
		amrapSummary(session.roundMarksMs, workStartMs(timeline), session.extraReps)
	);

	const loadsNeeded = $derived(loadsLabel(enriched.items));
	// Before Start the whole workout is listed, so you can set up for it.
	const listedItems = $derived(status === 'idle' ? enriched.items.map(itemLabel) : view.roundItems);

	const rows = $derived(planRows(enriched, timeline));
	const focus = $derived(planFocus(rows, session.position.segmentIndex));
	const focusIndex = $derived(focus?.index ?? rows.length);

	let confirmingEnd = $state(false);
	let showingShortcuts = $state(false);

	beforeNavigate((navigation) => {
		// An offer you haven't answered is still there when you come back.
		if (!inProgress || session.offeringResume) return;
		// Closing the tab or leaving the site: cancelling makes the browser ask "Leave site?".
		if (navigation.type === 'leave') return navigation.cancel();
		if (!confirm('Leave the workout? It will stop and nothing is saved.')) {
			return navigation.cancel();
		}
		session.abandon();
	});

	function revealRow(row: HTMLElement): void {
		row.scrollIntoView({ block: 'nearest' });
	}

	function endWorkout(): void {
		confirmingEnd = false;
		session.finish();
	}

	const actions: Record<ShortcutAction, () => void> = {
		start: () => session.start(),
		markRound: () => session.markRound(),
		pause: () => session.pause(),
		resume: () => session.resume(),
		undoRound: () => session.undoRound(),
		skipBack: () => session.skipBack(),
		skipForward: () => session.skipForward(),
		toggleMute: () => session.toggleMute(),
		toggleFullscreen: () => fullscreen.toggle(),
		showShortcuts: () => (showingShortcuts = true)
	};

	const allowedBeforeResume: ShortcutAction[] = ['resume', 'toggleFullscreen', 'showShortcuts'];

	function onKeydown(event: KeyboardEvent): void {
		if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
		if (confirmingEnd || showingShortcuts || isTyping(event.target)) return;

		const action = shortcutAction(event.key, {
			status,
			countingRounds,
			canSkipBack,
			canSkipForward
		});
		if (!action) return;
		// Until you resume, a key must not skip or undo anything in the saved workout.
		if (session.offeringResume && !allowedBeforeResume.includes(action)) return;

		// Also stops Space from scrolling, or from pressing a focused button a second time.
		event.preventDefault();
		actions[action]();
	}

	function isTyping(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		return target.isContentEditable || target.matches('input, textarea, select');
	}

	const shortcuts = [
		{ keys: 'Space', does: 'Start, round done, pause or resume' },
		{ keys: 'P', does: 'Pause or resume' },
		{ keys: 'Z', does: 'Undo the last round' },
		{ keys: '← →', does: 'Skip back or forward' },
		{ keys: 'M', does: 'Mute or unmute' },
		{ keys: 'F', does: 'Fullscreen' },
		{ keys: '?', does: 'This list' }
	];

	const outlineAgainstPhaseColour = 'ring-2 ring-current';

	const phaseBackground: Record<SegmentKind, string> = {
		prep: 'bg-warning text-warning-content',
		work: 'bg-success text-success-content',
		rest: 'bg-info text-info-content'
	};

	// Paused and finished drop the phase colour, so they can't pass for a running clock.
	const background = $derived.by(() => {
		if (status === 'finished') return 'bg-base-100';
		if (status === 'paused') return 'bg-base-200';
		return phaseBackground[view.kind];
	});
</script>

<svelte:window onkeydown={onKeydown} />

<main class={['flex min-h-dvh flex-col gap-4 p-4 text-center lg:h-dvh', background]}>
	<ProgressBar value={view.workoutProgress} label="Workout progress" size="thin" />

	<header class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
		<h1 class="col-start-2 text-lg font-semibold">{enriched.workout.name}</h1>
		<div class="flex justify-end gap-2">
			<!-- Keyboard shortcuts matter where there is a keyboard: the desktop layout. -->
			<div class="hidden lg:block">
				<Button
					variant="secondary"
					size="compact"
					aria-label="Keyboard shortcuts"
					onclick={() => (showingShortcuts = true)}
				>
					<Keyboard />
				</Button>
			</div>
			{#if fullscreen.supported}
				<Button
					variant="secondary"
					size="compact"
					aria-label={fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'}
					onclick={() => fullscreen.toggle()}
				>
					{#if fullscreen.active}<Minimize />{:else}<Maximize />{/if}
				</Button>
			{/if}
		</div>
	</header>

	<Dialog bind:open={showingShortcuts} title="Keyboard shortcuts">
		<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-left">
			{#each shortcuts as shortcut (shortcut.keys)}
				<dt><Kbd>{shortcut.keys}</Kbd></dt>
				<dd>{shortcut.does}</dd>
			{/each}
		</dl>
		{#snippet actions()}
			<Button onclick={() => (showingShortcuts = false)}>Close</Button>
		{/snippet}
	</Dialog>

	{#if status === 'finished'}
		<div class="flex flex-1 flex-col items-center justify-center gap-6">
			<p class="text-5xl font-bold">Done</p>
			{#if amrap}
				<p class="text-3xl font-bold">{summary.result}</p>
				<Stepper bind:value={session.extraReps} label="Extra reps" />
			{/if}
			<p class="text-xl">Total time <span class="font-semibold tabular-nums">{totalTime}</span></p>
			{#if amrap && summary.roundDurations.length > 0}
				<List ordered class="w-full max-w-sm" aria-label="Round durations">
					{#each summary.roundDurations as row (row.round)}
						<ListRow class="px-0 py-2 text-lg">
							<span>Round {row.round}</span>
							<span class="text-right tabular-nums">
								{#if row.note}
									<span class="text-sm opacity-70">{row.note}</span>
								{/if}
								{row.time}
							</span>
						</ListRow>
					{/each}
				</List>
			{/if}
			<ButtonLink href={resolve('/(app)')}>Back to home</ButtonLink>
		</div>
	{:else}
		<div class="flex flex-1 gap-8 lg:min-h-0">
			<section aria-label="Timer" class="flex flex-1 flex-col gap-4">
				<div class="flex flex-1 flex-col items-center justify-center gap-4">
					<!-- In an AMRAP's work the round count takes the heading's place. -->
					{#if !countingRounds}
						<p class="text-2xl font-semibold">{view.heading}</p>
					{/if}
					{#if status === 'paused'}
						<p class="text-xl font-semibold uppercase">Paused</p>
					{/if}
					<div class={[status === 'paused' && 'opacity-50']}>
						<BigDigits text={view.clock} label="Time left" />
					</div>
					{#if view.side}
						<p class="text-4xl font-black tracking-wide uppercase">{view.side}</p>
					{/if}
					{#if view.kind === 'rest' && view.next}
						<div>
							<p class="text-lg font-semibold uppercase">Up next</p>
							<p class="text-3xl font-bold text-balance">{view.next}</p>
						</div>
					{:else}
						{#if view.current}
							<p class="text-3xl font-bold text-balance">{view.current}</p>
						{/if}
						{#if view.tips}
							<ul class="max-w-sm space-y-1 text-lg text-balance" aria-label="Tips">
								{#each view.tips as tip, index (index)}
									<li>{tip}</li>
								{/each}
							</ul>
						{/if}
						{#if view.next && status !== 'idle'}
							<p class="text-xl text-balance">Next: {view.next}</p>
						{/if}
					{/if}
					{#if status === 'idle' && loadsNeeded}
						<p class="text-xl font-semibold">{loadsNeeded}</p>
					{/if}
					{#if listedItems}
						<!-- From lg up the list moves to the workout plan beside the timer. -->
						<List
							ordered
							class="w-full max-w-sm text-left text-lg leading-snug lg:hidden"
							aria-label={amrap ? 'Round exercises' : 'Exercises'}
						>
							{#each listedItems as item, index (index)}
								<ListRow class="px-0 py-0.5">{item}</ListRow>
							{/each}
						</List>
					{/if}
					{#if countingRounds}
						<div class="flex flex-wrap items-baseline justify-center gap-x-4">
							<p class="text-2xl font-semibold">
								Rounds <span class="text-5xl font-bold tabular-nums">{rounds.count}</span>
							</p>
							{#if rounds.durations}
								<p class="text-lg tabular-nums">
									Last {formatClock(rounds.durations.lastMs)} · Avg {formatClock(
										rounds.durations.averageMs
									)}
								</p>
							{/if}
						</div>
					{/if}
				</div>

				<div class="mx-auto w-full max-w-xl space-y-6">
					<!-- An AMRAP's work is one long segment: the workout bar at the top already shows it. -->
					{#if !countingRounds}
						<ProgressBar value={view.segmentProgress} label="Current segment" />
					{/if}

					{#if session.offeringResume}
						<div class="flex flex-col items-center gap-3">
							<Button size="xl" class="w-full" onclick={() => session.resume()}>Resume</Button>
							<Button variant="secondary" onclick={ondiscard}>Discard</Button>
							<ButtonLink href={resolve('/(app)')} variant="secondary">Back to home</ButtonLink>
						</div>
					{:else if status === 'idle'}
						<div class="flex flex-col items-center gap-3">
							<Button
								size="xl"
								class={['w-full', outlineAgainstPhaseColour]}
								onclick={() => session.start()}>Start</Button
							>
							<ButtonLink href={resolve('/(app)')} variant="secondary">Back to home</ButtonLink>
						</div>
					{:else}
						<div class="flex flex-col gap-3">
							{#if countingRounds}
								<Button
									size="xl"
									class={['min-h-[24dvh] w-full', outlineAgainstPhaseColour]}
									disabled={status === 'paused'}
									onclick={() => session.markRound()}
								>
									Round done
								</Button>
							{/if}
							<div class="flex gap-2">
								{#if canSkipBack}
									<Button
										variant="secondary"
										size="compact"
										class="flex-1"
										aria-label="Skip back"
										onclick={() => session.skipBack()}
									>
										<SkipBack />
									</Button>
								{/if}
								{#if countingRounds}
									<Button
										variant="secondary"
										size="compact"
										class="flex-1"
										aria-label="Undo round"
										disabled={rounds.count === 0}
										onclick={() => session.undoRound()}
									>
										<Undo2 />
									</Button>
								{/if}
								{#if status === 'paused'}
									<Button
										size="compact"
										class={['flex-2', outlineAgainstPhaseColour]}
										aria-label="Resume"
										onclick={() => session.resume()}
									>
										<Play />
									</Button>
								{:else}
									<Button
										variant={countingRounds ? 'secondary' : 'primary'}
										size="compact"
										class={['flex-2', !countingRounds && outlineAgainstPhaseColour]}
										aria-label="Pause"
										onclick={() => session.pause()}
									>
										<Pause />
									</Button>
								{/if}
								{#if canSkipForward}
									<Button
										variant="secondary"
										size="compact"
										class="flex-1"
										aria-label="Skip forward"
										onclick={() => session.skipForward()}
									>
										<SkipForward />
									</Button>
								{/if}
								<Button
									variant="secondary"
									size="compact"
									class="flex-1"
									aria-label={session.muted ? 'Unmute' : 'Mute'}
									onclick={() => session.toggleMute()}
								>
									{#if session.muted}<VolumeOff />{:else}<Volume2 />{/if}
								</Button>
								<Button
									variant="danger"
									size="compact"
									class="flex-1"
									onclick={() => (confirmingEnd = true)}
								>
									<Square fill="currentColor" />End
								</Button>
							</div>
						</div>

						{#if session.wakeLock.status === 'unsupported' || session.wakeLock.status === 'refused'}
							<p class="text-sm opacity-70">
								Keep your screen on: this browser can't keep it awake.
							</p>
						{/if}

						<Dialog bind:open={confirmingEnd} title="End the workout?">
							The timer stops here and shows your total time.
							{#snippet actions()}
								<Button variant="secondary" onclick={() => (confirmingEnd = false)}
									>Keep going</Button
								>
								<Button variant="danger" onclick={endWorkout}>End workout</Button>
							{/snippet}
						</Dialog>
					{/if}
				</div>
			</section>

			<aside
				aria-label="Workout plan"
				class="hidden w-80 shrink-0 flex-col gap-6 overflow-y-auto text-left lg:flex xl:w-96"
			>
				{#if amrap}
					<div>
						<h2 class="mb-2 text-lg font-semibold">Each round</h2>
						<List ordered aria-label="Round exercises">
							{#each view.roundItems ?? [] as item, index (index)}
								<ListRow class="px-0 py-2 text-lg">{item}</ListRow>
							{/each}
						</List>
					</div>
					{#if summary.roundDurations.length > 0}
						<div>
							<h2 class="mb-2 text-lg font-semibold">Round durations</h2>
							<List ordered aria-label="Round durations">
								{#each summary.roundDurations as row (row.round)}
									<ListRow class="px-0 py-2 text-lg">
										<span>Round {row.round}</span>
										<span class="text-right tabular-nums">{row.time}</span>
									</ListRow>
								{/each}
							</List>
						</div>
					{/if}
				{:else}
					<List ordered>
						{#each rows as row, index (row.firstSegmentIndex)}
							<ListRow
								{@attach index === focusIndex && revealRow}
								aria-current={index === focusIndex && !focus?.upNext ? 'step' : undefined}
								class={[
									'items-baseline gap-3 px-3 py-2 text-lg',
									index < focusIndex && 'opacity-50',
									index === focusIndex &&
										!focus?.upNext &&
										'bg-base-100 font-semibold text-base-content',
									index === focusIndex && focus?.upNext && 'ring-2 ring-current'
								]}
							>
								<span class="tabular-nums">{row.time}</span>
								<span class="flex-1">{row.label}</span>
								{#if index === focusIndex && focus?.upNext}
									<span class="text-sm font-semibold uppercase">Up next</span>
								{/if}
							</ListRow>
						{/each}
					</List>
				{/if}
			</aside>
		</div>
	{/if}
</main>
