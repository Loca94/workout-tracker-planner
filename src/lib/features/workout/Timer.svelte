<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { activeMs } from '#lib/engine/playback.ts';
	import type { SegmentKind, Timeline } from '#lib/engine/timeline.ts';
	import { formatClock } from '#lib/format/clock.ts';
	import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { Session } from './session.svelte';
	import { timerView } from './timerView';

	type Props = { enriched: EnrichedWorkout; timeline: Timeline };

	let { enriched, timeline }: Props = $props();

	// The page wraps this component in {#key}, so a different workout gets a new Timer.
	// svelte-ignore state_referenced_locally
	const session = new Session(timeline);

	const view = $derived(timerView(enriched, timeline, session.position));
	const status = $derived(session.status);
	const inProgress = $derived(status === 'running' || status === 'paused');
	const totalTime = $derived(formatClock(activeMs(session.playback, session.now)));

	let confirmingEnd = $state(false);

	beforeNavigate((navigation) => {
		if (!inProgress) return;
		// Closing the tab or leaving the site: cancelling makes the browser ask "Leave site?".
		if (navigation.type === 'leave') return navigation.cancel();
		if (!confirm('Leave the workout? It will stop and nothing is saved.')) navigation.cancel();
	});

	function endWorkout(): void {
		confirmingEnd = false;
		session.finish();
	}

	const background: Record<SegmentKind, string> = {
		prep: 'bg-prep',
		work: 'bg-work',
		rest: 'bg-rest'
	};
</script>

<main
	class={[
		'flex min-h-dvh flex-col gap-6 p-4 text-center',
		status === 'finished' ? 'bg-surface' : background[view.kind]
	]}
>
	<ProgressBar value={view.workoutProgress} label="Workout progress" size="thin" />

	<h1 class="text-lg font-semibold">{enriched.workout.name}</h1>

	{#if status === 'finished'}
		<div class="flex flex-1 flex-col items-center justify-center gap-6">
			<p class="text-5xl font-bold">Done</p>
			<p class="text-xl">Total time <span class="font-semibold tabular-nums">{totalTime}</span></p>
			<ButtonLink href={resolve('/(app)')}>Back to home</ButtonLink>
		</div>
	{:else}
		<div class="flex flex-1 flex-col items-center justify-center gap-4">
			<p class="text-2xl font-semibold">{view.heading}</p>
			{#if status === 'paused'}
				<p class="text-xl font-semibold uppercase">Paused</p>
			{/if}
			<BigDigits text={view.clock} label="Time left" />
			{#if view.current}
				<p class="text-3xl font-bold text-balance">{view.current}</p>
			{/if}
			{#if view.next}
				<p class="text-xl text-balance">Next: {view.next}</p>
			{/if}
		</div>

		<div class="mx-auto w-full max-w-xl space-y-6">
			<ProgressBar value={view.segmentProgress} label="Current segment" />

			{#if status === 'idle'}
				<div class="flex flex-col items-center gap-3">
					<Button size="xl" class="w-full" onclick={() => session.start()}>Start</Button>
					<ButtonLink href={resolve('/(app)')} variant="secondary">Back to home</ButtonLink>
				</div>
			{:else}
				<div class="flex flex-col gap-3">
					<div class="grid grid-cols-[1fr_2fr_1fr] gap-3">
						<Button variant="secondary" aria-label="Skip back" onclick={() => session.skipBack()}>
							Back
						</Button>
						{#if status === 'paused'}
							<Button size="xl" onclick={() => session.resume()}>Resume</Button>
						{:else}
							<Button size="xl" onclick={() => session.pause()}>Pause</Button>
						{/if}
						<Button
							variant="secondary"
							aria-label="Skip forward"
							onclick={() => session.skipForward()}
						>
							Skip
						</Button>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<Button variant="secondary" onclick={() => session.toggleMute()}>
							{session.muted ? 'Unmute' : 'Mute'}
						</Button>
						<Button variant="danger" onclick={() => (confirmingEnd = true)}>End</Button>
					</div>
				</div>

				{#if session.wakeLock.status === 'unsupported' || session.wakeLock.status === 'refused'}
					<p class="text-sm text-muted">Keep your screen on: this browser can't keep it awake.</p>
				{/if}

				<Dialog bind:open={confirmingEnd} title="End the workout?">
					The timer stops here and shows your total time.
					{#snippet actions()}
						<Button variant="secondary" onclick={() => (confirmingEnd = false)}>Keep going</Button>
						<Button variant="danger" onclick={endWorkout}>End workout</Button>
					{/snippet}
				</Dialog>
			{/if}
		</div>
	{/if}
</main>
