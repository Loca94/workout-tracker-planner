<script lang="ts">
	import { onDestroy } from 'svelte';
	import { resolve } from '$app/paths';
	import type { SegmentKind, Timeline } from '#lib/engine/timeline.ts';
	import type { EnrichedWorkout } from '#lib/model/enrichWorkout.ts';
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { Session } from './session.svelte';
	import { timerView } from './timerView';

	type Props = { enriched: EnrichedWorkout; timeline: Timeline };

	let { enriched, timeline }: Props = $props();

	// The page wraps this component in {#key}, so a different workout gets a new Timer.
	// svelte-ignore state_referenced_locally
	const session = new Session(timeline);
	onDestroy(() => session.destroy());

	const view = $derived(timerView(enriched, timeline, session.position));
	const status = $derived(session.playback.status);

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
			<ButtonLink href={resolve('/(app)')}>Back to home</ButtonLink>
		</div>
	{:else}
		<div class="flex flex-1 flex-col items-center justify-center gap-4">
			<p class="text-2xl font-semibold">{view.heading}</p>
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
			{/if}
		</div>
	{/if}
</main>
