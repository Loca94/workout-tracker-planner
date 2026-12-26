<script lang="ts">
	import { ArrowDown, ArrowUp, Copy, Trash2 } from '@lucide/svelte';
	import Bell from '#lib/features/bell/Bell.svelte';
	import LoadMark from '#lib/features/bell/LoadMark.svelte';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { itemLabel } from '#lib/format/itemLabel.ts';
	import { effectiveMuscles, findVariation, type Exercise } from '#lib/model/exercise.ts';
	import Button from '#lib/ui/Button.svelte';
	import Collapse from '#lib/ui/Collapse.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Select from '#lib/ui/Select.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import Switch from '#lib/ui/Switch.svelte';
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
	const variation = $derived(exercise && findVariation(exercise, row.variationId));
	const item = $derived(itemFromRow(row));
	const levels = $derived(
		exercise && variation ? muscleLevels(effectiveMuscles(exercise, variation.id)) : {}
	);

	const kindOptions = [
		{ value: 'reps' as const, label: 'Reps' },
		{ value: 'hold' as const, label: 'Hold' }
	];

	function selectVariation(variationId: string): void {
		const variation = exercise && findVariation(exercise, variationId);
		if (variation) changeVariation(row, variation);
	}
</script>

{#snippet load(kg: number)}
	{#if kg === 0}0{:else}<Bell {kg} class="h-13" />{/if}
{/snippet}

<Collapse
	title="{rowNumber}. {name}"
	summary={itemLabel({ ...item, variationName: variation?.name ?? name })}
	group="exercise-rows"
	titleClass="ps-14 py-3"
	{ontoggle}
>
	{#snippet mark()}
		<LoadMark kg={item.loadKg} {levels} class="h-12 w-10" />
	{/snippet}

	<Field label="Variation">
		<Select
			options={variationOptions}
			bind:value={() => row.variationId, selectVariation}
			class="w-full"
		/>
	</Field>

	<ToggleGroup label="Type" options={kindOptions} bind:value={row.kind} />

	<div class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">
		{#if row.kind === 'reps'}
			<Stepper label="Reps" bind:value={row.reps} min={1} max={999} />
		{:else}
			<Stepper label="Hold (seconds)" bind:value={row.holdSec} min={5} max={600} step={5} />
		{/if}
		<Stepper label="Load (kg)" bind:value={row.loadKg} min={0} max={200} step={2} display={load} />
	</div>

	<Switch label="Done on each side" bind:checked={row.perSide} />

	<div class="flex justify-between gap-2">
		<Button
			variant="ghost"
			size="compact"
			aria-label="Move exercise {rowNumber} up"
			disabled={rowNumber === 1}
			onclick={() => onmove(-1)}
		>
			<ArrowUp aria-hidden="true" />
		</Button>
		<Button
			variant="ghost"
			size="compact"
			aria-label="Move exercise {rowNumber} down"
			disabled={rowNumber === rowCount}
			onclick={() => onmove(1)}
		>
			<ArrowDown aria-hidden="true" />
		</Button>
		<Button
			variant="ghost"
			size="compact"
			class="ml-auto"
			aria-label="Duplicate exercise {rowNumber}"
			onclick={onduplicate}
		>
			<Copy aria-hidden="true" />
		</Button>
		<Button
			variant="ghost"
			size="compact"
			aria-label="Remove exercise {rowNumber}"
			onclick={onremove}
		>
			<Trash2 aria-hidden="true" />
		</Button>
	</div>
</Collapse>
