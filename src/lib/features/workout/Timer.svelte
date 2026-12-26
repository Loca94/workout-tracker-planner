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
	import { roundDurations } from '#lib/engine/rounds.ts';
	import { workStartMs, type SegmentKind, type Timeline } from '#lib/engine/timeline.ts';
	import { formatClock } from '#lib/format/clock.ts';
	import type { ActiveSession } from '#lib/model/activeSession.ts';
	import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Kbd from '#lib/ui/Kbd.svelte';
	import { isAppleMobile } from '#lib/features/appleMobile.ts';
	import RoundDurationList from '#lib/features/session/RoundDurationList.svelte';
	import TimelineProgress from '#lib/features/timeline/TimelineProgress.svelte';
	import FinishScreen from './FinishScreen.svelte';
	import { Fullscreen } from './fullscreen.svelte';
	import NowAndNext from './NowAndNext.svelte';
	import { planFocus, planRows } from './planRows';
	import RoundExercises from './RoundExercises.svelte';
	import { Session } from './session.svelte';
	import { shortcutAction, type ShortcutAction } from './shortcutAction';
	import StartScreen from './StartScreen.svelte';
	import { timerView } from './timerView';
	import WorkoutPlan from './WorkoutPlan.svelte';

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
	const appleMobile = isAppleMobile(navigator.userAgent, navigator.maxTouchPoints);
	const fullscreen = new Fullscreen();

	const view = $derived(timerView(enriched, timeline, session.position));
	const status = $derived(session.status);
	const inProgress = $derived(status === 'running' || status === 'paused');

	const amrap = $derived(enriched.workout.mode === 'amrap');
	const countingRounds = $derived(amrap && view.kind === 'work');
	const rounds = $derived(session.rounds);
	// In an AMRAP, skipping inside the work would only end it early or break the round durations.
	const canSkipBack = $derived(!amrap);
	const canSkipForward = $derived(!amrap || view.kind === 'prep');
	const durationsMs = $derived(roundDurations(session.roundMarksMs, workStartMs(timeline)));

	const rows = $derived(planRows(enriched, timeline));
	const focus = $derived(planFocus(rows, session.position.segmentIndex));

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

	// On a phase colour, the main button is in the page's colour and the others a shade of the text's.
	const mainButton = 'border-transparent bg-base-100 text-base-content';
	const quietButton = 'flex-1 border-transparent bg-current/12 text-current max-[23rem]:px-2';

	const phaseBackground: Record<SegmentKind, string> = {
		prep: 'bg-warning text-warning-content',
		work: 'bg-success text-success-content',
		rest: 'bg-info text-info-content'
	};

	// Paused drops the phase colour, so it can't pass for a running clock.
	const background = $derived(
		status === 'paused' ? 'bg-base-200 text-base-content' : phaseBackground[view.kind]
	);
</script>

<svelte:window onkeydown={onKeydown} />

{#if session.cues.flashing}
	<div
		data-alert-flash
		aria-hidden="true"
		class="pointer-events-none fixed inset-0 z-50 bg-base-content/80"
	></div>
{/if}

{#snippet screenControls()}
	<div class="flex">
		<!-- Keyboard shortcuts matter where there is a keyboard: the desktop layout. -->
		<Button
			variant="ghost"
			size="compact"
			class="max-lg:hidden"
			aria-label="Keyboard shortcuts"
			onclick={() => (showingShortcuts = true)}
		>
			<Keyboard />
		</Button>
		{#if fullscreen.supported}
			<Button
				variant="ghost"
				size="compact"
				aria-label={fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'}
				onclick={() => fullscreen.toggle()}
			>
				{#if fullscreen.active}<Minimize />{:else}<Maximize />{/if}
			</Button>
		{/if}
	</div>
{/snippet}

{#if status === 'finished'}
	{#if session.record}
		<FinishScreen record={session.record} />
	{/if}
{:else if status === 'idle'}
	<StartScreen {enriched} {screenControls} onstart={() => session.start()} />
{:else}
	<main
		class={[
			'isolate flex h-dvh flex-col gap-3 overflow-y-auto p-4 lg:gap-5 lg:p-8',
			'pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]',
			background
		]}
	>
		<!-- The screen fills up as the block goes by, to be seen from across the room. -->
		<div
			role="progressbar"
			aria-label="Current segment"
			aria-valuenow={Math.round(view.segmentProgress * 100)}
			class="fixed inset-0 -z-10 origin-left bg-current/12"
			style:transform="scaleX({view.segmentProgress})"
		></div>

		{#if !amrap}
			<TimelineProgress
				{timeline}
				items={enriched.items}
				progress={view.workoutProgress}
				label="Workout progress"
				class="h-7 shrink-0 lg:h-10"
			/>
		{/if}

		<header class="-mr-3 flex items-start justify-between gap-4">
			<div class="min-w-0">
				<h1 class="truncate font-medium lg:text-xl">{enriched.workout.name}</h1>
				<div class="flex items-center gap-3 text-2xl font-bold lg:text-4xl">
					<!-- In an AMRAP's work the round count takes the heading's place. -->
					{#if !countingRounds}<p>{view.heading}</p>{/if}
					{#if status === 'paused'}
						<p class="rounded-full bg-base-content px-4 text-base-100">Paused</p>
					{/if}
				</div>
			</div>
			{@render screenControls()}
		</header>

		<div class="flex min-h-0 flex-1 gap-12">
			<section aria-label="Timer" class="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
				<div class="flex flex-1 flex-col gap-4 lg:gap-6 sideways:flex-row sideways:gap-8">
					<div
						class={[
							'flex flex-1 flex-col gap-3 lg:max-h-none sideways:max-h-none',
							countingRounds ? 'max-h-[calc(42vw+4rem)]' : 'max-h-[42vw]'
						]}
					>
						<div class={['min-h-14 flex-1', status === 'paused' && 'opacity-50']}>
							<BigDigits text={view.clock} label="Time left" />
						</div>
						{#if countingRounds}
							<div class="flex items-baseline justify-between gap-4">
								<p class="text-2xl font-semibold whitespace-nowrap">
									Rounds <span class="text-5xl type-number lg:text-8xl">{rounds.count}</span>
								</p>
								{#if rounds.durations}
									<p class="text-right text-sm tabular-nums min-[23rem]:text-base lg:text-xl">
										Last {formatClock(rounds.durations.lastMs)}, average {formatClock(
											rounds.durations.averageMs
										)}
									</p>
								{/if}
							</div>
						{/if}
					</div>

					<!-- From lg up a round's exercises are listed beside the timer. -->
					<div class={['my-auto sideways:flex-1', amrap && 'lg:hidden']}>
						{#if amrap}
							<RoundExercises
								items={enriched.items}
								class="text-[clamp(0.875rem,min(2.3dvh,4.6vw),1.75rem)]/tight"
							/>
						{:else}
							<NowAndNext {view} />
						{/if}
					</div>

					{#if countingRounds && !session.offeringResume}
						<Button
							size="xl"
							class={['h-auto min-h-16 flex-1 rounded-box px-4 text-3xl font-bold', mainButton]}
							disabled={status === 'paused'}
							onclick={() => session.markRound()}
						>
							Round done
						</Button>
					{/if}
				</div>

				{#if session.offeringResume}
					<div class="flex flex-col gap-3 sideways:flex-row">
						<Button
							size="xl"
							class="sideways:h-14 sideways:flex-1"
							onclick={() => session.resume()}
						>
							Resume
						</Button>
						<div class="flex gap-3 sideways:flex-1">
							<Button variant="secondary" class="flex-1" onclick={ondiscard}>Discard</Button>
							<ButtonLink href={resolve('/(app)')} variant="secondary" class="flex-1">
								Back to home
							</ButtonLink>
						</div>
					</div>
				{:else}
					<div class="flex gap-2">
						{#if canSkipBack}
							<Button
								size="compact"
								class={quietButton}
								aria-label="Skip back"
								onclick={() => session.skipBack()}
							>
								<SkipBack />
							</Button>
						{/if}
						{#if countingRounds}
							<Button
								size="compact"
								class={quietButton}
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
								class="flex-2"
								aria-label="Resume"
								onclick={() => session.resume()}
							>
								<Play fill="currentColor" />
							</Button>
						{:else}
							<Button
								size="compact"
								class={countingRounds ? quietButton : ['flex-2', mainButton]}
								aria-label="Pause"
								onclick={() => session.pause()}
							>
								<Pause fill="currentColor" />
							</Button>
						{/if}
						{#if canSkipForward}
							<Button
								size="compact"
								class={quietButton}
								aria-label="Skip forward"
								onclick={() => session.skipForward()}
							>
								<SkipForward />
							</Button>
						{/if}
						<Button
							size="compact"
							class={quietButton}
							aria-label={session.muted ? 'Unmute' : 'Mute'}
							onclick={() => session.toggleMute()}
						>
							{#if session.muted}<VolumeOff />{:else}<Volume2 />{/if}
						</Button>
						<Button size="compact" class={quietButton} onclick={() => (confirmingEnd = true)}>
							<Square fill="currentColor" />End
						</Button>
					</div>

					{#if session.wakeLock.status === 'unsupported' || session.wakeLock.status === 'refused'}
						<p class="text-sm">Keep your screen on: this browser can't keep it awake.</p>
					{/if}
					{#if appleMobile && !session.muted}
						<p class="text-sm">No beeps? Check the silent switch.</p>
					{/if}
				{/if}
			</section>

			<aside
				aria-label="Workout plan"
				class="w-88 shrink-0 space-y-8 overflow-y-auto max-lg:hidden xl:w-96"
			>
				{#if amrap}
					<section class="space-y-3">
						<h2 class="text-xl font-bold">Each round</h2>
						<RoundExercises items={enriched.items} class="text-xl" />
					</section>
					{#if durationsMs.length > 0}
						<section class="space-y-3">
							<h2 class="text-xl font-bold">Round durations</h2>
							<RoundDurationList {durationsMs} barClass="bg-current/70" />
						</section>
					{/if}
				{:else}
					<WorkoutPlan {rows} {focus} />
				{/if}
			</aside>
		</div>
	</main>

	<Dialog bind:open={confirmingEnd} title="End the workout?">
		The timer stops here and shows your total time.
		{#snippet actions()}
			<Button variant="secondary" onclick={() => (confirmingEnd = false)}>Keep going</Button>
			<Button variant="danger" onclick={endWorkout}>End workout</Button>
		{/snippet}
	</Dialog>
{/if}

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
