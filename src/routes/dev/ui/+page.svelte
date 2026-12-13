<script lang="ts">
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import type { ButtonVariant } from '#lib/ui/buttonVariants.ts';
	import { resolve } from '$app/paths';

	const variants: ButtonVariant[] = ['primary', 'secondary', 'danger'];

	let reps = $state(0);
	let load = $state(16);
	let progress = $state(0.4);
	let dialogOpen = $state(false);
	let lastChoice = $state('none yet');

	function choose(choice: string) {
		lastChoice = choice;
		dialogOpen = false;
	}
</script>

<svelte:head>
	<title>UI primitives</title>
</svelte:head>

<main class="mx-auto max-w-3xl space-y-10 p-4">
	<h1 class="text-2xl font-bold">UI primitives</h1>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Button</h2>
		{#each ['md', 'compact', 'xl'] as const as size (size)}
			<div class="flex flex-wrap gap-3">
				{#each variants as variant (variant)}
					<Button {variant} {size}>{variant} {size}</Button>
				{/each}
				<Button {size} disabled>disabled</Button>
			</div>
		{/each}
		<ButtonLink href={resolve('/(app)')} variant="secondary">ButtonLink to Home</ButtonLink>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Stepper</h2>
		<div class="flex flex-wrap gap-8">
			<Stepper label="Extra reps" bind:value={reps} />
			<Stepper label="Load (kg)" bind:value={load} min={4} max={48} step={4} />
		</div>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">BigDigits</h2>
		<BigDigits text="00:45" label="Time left" />
		<BigDigits text="1:02:05" />
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">ProgressBar</h2>
		<ProgressBar value={progress} label="Segment progress" />
		<ProgressBar value={progress} label="Workout progress" size="thin" />
		<label class="flex items-center gap-3 text-sm">
			Value
			<input type="range" min="0" max="1" step="0.01" bind:value={progress} />
			<span class="tabular-nums">{Math.round(progress * 100)}%</span>
		</label>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Dialog</h2>
		<Button variant="danger" onclick={() => (dialogOpen = true)}>End workout…</Button>
		<p class="text-sm text-muted">Last choice: {lastChoice}</p>
		<Dialog bind:open={dialogOpen} title="End workout?">
			The time so far won't be saved.
			{#snippet actions()}
				<Button variant="secondary" onclick={() => choose('keep going')}>Keep going</Button>
				<Button variant="danger" onclick={() => choose('end')}>End</Button>
			{/snippet}
		</Dialog>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Card</h2>
		<Card>
			<p class="font-semibold">A card</p>
			<p class="text-sm text-muted">On surface-raised, for lists and panels.</p>
		</Card>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Phase colours</h2>
		<div class="grid grid-cols-3 gap-3 text-center font-semibold">
			<div class="rounded bg-prep p-6">prep</div>
			<div class="rounded bg-work p-6">work</div>
			<div class="rounded bg-rest p-6">rest</div>
		</div>
	</section>
</main>
