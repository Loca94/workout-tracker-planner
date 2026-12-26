<script lang="ts">
	import type { ButtonVariant } from '#lib/ui/buttonVariants.ts';
	import { resolve } from '$app/paths';
	import Bell from '#lib/features/bell/Bell.svelte';
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import Alert from '#lib/ui/Alert.svelte';
	import BigDigits from '#lib/ui/BigDigits.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Card from '#lib/ui/Card.svelte';
	import BarChart from '#lib/ui/charts/BarChart.svelte';
	import LineChart from '#lib/ui/charts/LineChart.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Collapse from '#lib/ui/Collapse.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Input from '#lib/ui/Input.svelte';
	import Kbd from '#lib/ui/Kbd.svelte';
	import List from '#lib/ui/List.svelte';
	import ListRow from '#lib/ui/ListRow.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';
	import Radio from '#lib/ui/Radio.svelte';
	import Select from '#lib/ui/Select.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import SortableList from '#lib/ui/SortableList.svelte';
	import { moveItem } from '#lib/ui/dragReorder.ts';
	import Stepper from '#lib/ui/Stepper.svelte';
	import Switch from '#lib/ui/Switch.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';

	const variants: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'dashed', 'danger'];
	const loads = [4, 8, 12, 14, 16, 18, 20, 24, 28, 32, 40];

	const weeklyVolume = [1240, 980, 0, 1510, 1820, 1650, 2100, 1900, 0, 2380, 2250, 2610].map(
		(value, index) => ({ label: `W${index + 1}`, value })
	);
	const roundsPerSession = [6, 7, 7, 8, 7, 9, 10, 10].map((value, index) => ({
		label: `${index + 3} Dec`,
		value
	}));

	let reps = $state(0);
	let load = $state(16);
	let dialogOpen = $state(false);
	let sheetOpen = $state(false);
	let sortable = $state([
		{ key: 'swing', name: 'Swing' },
		{ key: 'halo', name: 'Halo' },
		{ key: 'squat', name: 'Goblet squat' }
	]);
	let lastChoice = $state('none yet');
	let name = $state('Halo');
	let perSide = $state(false);
	let picked = $state('one');
	let variation = $state('two-hand');
	let period = $state('week');
	let chipSelected = $state(true);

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
		<h2 class="text-lg font-semibold">Names and numbers</h2>
		<PosterTitle tag="p" text="Goblet squat" />
		<p class="text-3xl type-name">Swing, squat, halo EMOM</p>
		<p class="text-5xl type-number">09:00</p>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Kettlebells</h2>
		<p class="text-sm">A band on the handle marks an in-between weight.</p>
		<div class="flex flex-wrap gap-2">
			{#each loads as kg (kg)}<Bell {kg} class="h-16" />{/each}
		</div>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Body figure</h2>
		<div class="flex items-end gap-6 text-kettlebell">
			<BodyFigure levels={{ quads: 1, core: 0.5, glutes: 0.5 }} class="h-52" />
			<BodyFigure frontOnly levels={{ quads: 1, core: 0.5 }} class="h-12" />
		</div>
	</section>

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
		<div class="h-40"><BigDigits text="00:45" label="Time left" /></div>
		<div class="h-40"><BigDigits text="1:02:05" /></div>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Form controls</h2>
		<Field label="Name"><Input class="w-full" bind:value={name} /></Field>
		<Field label="How to"><Textarea rows={2} /></Field>
		<Field label="Variation">
			<Select
				options={[
					{ value: 'two-hand', label: 'Two-hand swing' },
					{ value: 'one-arm', label: 'One-arm swing' }
				]}
				bind:value={variation}
				class="w-full"
			/>
		</Field>
		<Switch label="Done on each side" bind:checked={perSide} />
		<div class="flex gap-6">
			<Radio label="One" name="choice" value="one" bind:group={picked} />
			<Radio label="Two" name="choice" value="two" bind:group={picked} />
		</div>
		<ToggleGroup
			label="Show"
			options={[
				{ value: 'week', label: 'Week' },
				{ value: 'month', label: 'Month' }
			]}
			bind:value={period}
		/>
		<Chip selected={chipSelected} onclick={() => (chipSelected = !chipSelected)}>Chip</Chip>
		<Alert>Something couldn't be saved.</Alert>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">List and Kbd</h2>
		<List>
			<ListRow><span>Space</span><Kbd>␣</Kbd></ListRow>
			<ListRow><span>Mute</span><Kbd>M</Kbd></ListRow>
		</List>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Collapse</h2>
		<Collapse title="Swing" summary="Two-hand swing ×15" group="showcase" badge="Default">
			{#snippet mark()}<Bell kg={24} class="h-10" />{/snippet}
			<p>Opening one closes the other.</p>
		</Collapse>
		<Collapse title="Halo" summary="Halo ×5 / side" group="showcase">
			<p>Only one is open at a time.</p>
		</Collapse>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">SortableList</h2>
		<SortableList
			items={sortable}
			label="Sortable exercises"
			handleLabel={(index) => `Drag ${sortable[index]!.name}`}
			onmove={(from, to) => moveItem(sortable, from, to)}
		>
			{#snippet row(item)}
				<Collapse title={item.name} summary="Drag the grip" group="sortable" titleClass="ps-14">
					<p>An open row closes when you pick it up.</p>
				</Collapse>
			{/snippet}
		</SortableList>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Disclosure</h2>
		<Disclosure label="Muscles" count={2}>
			<p>Hidden until asked for.</p>
		</Disclosure>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Dialog</h2>
		<Button variant="danger" onclick={() => (dialogOpen = true)}>End workout…</Button>
		<p class="text-sm text-base-content/70">Last choice: {lastChoice}</p>
		<Dialog bind:open={dialogOpen} title="End workout?">
			The time so far won't be saved.
			{#snippet actions()}
				<Button variant="secondary" onclick={() => choose('keep going')}>Keep going</Button>
				<Button variant="danger" onclick={() => choose('end')}>End</Button>
			{/snippet}
		</Dialog>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Sheet</h2>
		<Button variant="secondary" onclick={() => (sheetOpen = true)}>Open sheet</Button>
		<Sheet bind:open={sheetOpen} title="A sheet">
			<p>Content that scrolls between the title and the actions.</p>
			{#snippet actions()}
				<Button onclick={() => (sheetOpen = false)}>Close</Button>
			{/snippet}
		</Sheet>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Card</h2>
		<Card>
			<p class="font-semibold">A card</p>
			<p class="text-sm text-base-content/70">For lists and panels.</p>
		</Card>
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Charts</h2>
		<BarChart
			points={weeklyVolume}
			formatValue={(value) => `${value.toLocaleString()} kg`}
			labelHeading="Week"
			valueHeading="Volume"
		/>
		<LineChart
			points={roundsPerSession}
			formatValue={(value) => `${value} rounds`}
			labelHeading="Session"
			valueHeading="Rounds"
		/>
		<BarChart points={[]} formatValue={String} labelHeading="Week" valueHeading="Volume" />
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Phase colours</h2>
		<div class="grid grid-cols-3 gap-3 text-center font-semibold">
			<div class="rounded-box bg-warning p-6 text-warning-content">prep</div>
			<div class="rounded-box bg-success p-6 text-success-content">work</div>
			<div class="rounded-box bg-info p-6 text-info-content">rest</div>
		</div>
	</section>
</main>
