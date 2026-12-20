<script lang="ts">
	import { ArrowDown, ArrowUp } from '@lucide/svelte';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { findVariation, type Exercise } from '#lib/model/exercise.ts';
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Collapse from '#lib/ui/Collapse.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Select from '#lib/ui/Select.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import ToggleGroup from '#lib/ui/ToggleGroup.svelte';
	import { changeVariation, itemFromRow, type DraftRow } from './rowDraft';

	type Props = {
		row: DraftRow;
		rowNumber: number;
		rowCount: number;
		exercise: Exercise | undefined;
		onmove: (offset: -1 | 1) => void;
		onduplicate: () => void;
		onremove: () => void;
		ontoggle: (open: boolean) => void;
	};

	let {
		row = $bindable(),
		rowNumber,
		rowCount,
		exercise,
		onmove,
		onduplicate,
		onremove,
		ontoggle
	}: Props = $props();

	const variationOptions = $derived(
		(exercise?.variations ?? []).map((variation) => ({
			value: variation.id,
			label: variation.name
		}))
	);

	const name = $derived(exercise?.name ?? 'Unknown exercise');
	const summary = $derived.by(() => {
		const variation = exercise && findVariation(exercise, row.variationId);
		return itemLabel({
			...itemFromRow(row),
			exerciseName: name,
			variationName: variation?.name ?? name
		});
	});

	const kindOptions = [
		{ value: 'reps' as const, label: 'Reps' },
		{ value: 'hold' as const, label: 'Hold' }
	];

	function selectVariation(variationId: string): void {
		const variation = exercise && findVariation(exercise, variationId);
		if (variation) changeVariation(row, variation);
	}
</script>

<Collapse title="{rowNumber}. {name}" {summary} group="exercise-rows" titleClass="ps-14" {ontoggle}>
	<Field label="Variation">
		<Select
			options={variationOptions}
			bind:value={() => row.variationId, selectVariation}
			class="w-full"
		/>
	</Field>

	<ToggleGroup label="Type" options={kindOptions} bind:value={row.kind} />

	<div class="flex flex-wrap gap-x-8 gap-y-4">
		{#if row.kind === 'reps'}
			<Stepper label="Reps" bind:value={row.reps} min={1} max={999} />
		{:else}
			<Stepper label="Hold (seconds)" bind:value={row.holdSec} min={5} max={600} step={5} />
		{/if}
		<Stepper label="Load (kg)" bind:value={row.loadKg} min={0} max={200} step={2} />
	</div>

	<Checkbox label="Done on each side" bind:checked={row.perSide} />

	<div class="flex flex-wrap gap-3">
		<Button
			variant="secondary"
			size="compact"
			aria-label="Move exercise {rowNumber} up"
			disabled={rowNumber === 1}
			onclick={() => onmove(-1)}><ArrowUp aria-hidden="true" /></Button
		>
		<Button
			variant="secondary"
			size="compact"
			aria-label="Move exercise {rowNumber} down"
			disabled={rowNumber === rowCount}
			onclick={() => onmove(1)}><ArrowDown aria-hidden="true" /></Button
		>
		<Button
			variant="secondary"
			size="compact"
			aria-label="Duplicate exercise {rowNumber}"
			onclick={onduplicate}>Duplicate</Button
		>
		<Button
			variant="secondary"
			size="compact"
			aria-label="Remove exercise {rowNumber}"
			onclick={onremove}>Remove</Button
		>
	</div>
</Collapse>
