<script lang="ts">
	import { onMount } from 'svelte';
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { musclesLabel } from '#lib/format/musclesLabel.ts';
	import type { ExerciseCategory } from '#lib/model/exercise.ts';
	import type { Muscles } from '#lib/model/muscles.ts';
	import Button from '#lib/ui/Button.svelte';
	import Collapse from '#lib/ui/Collapse.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Input from '#lib/ui/Input.svelte';
	import Radio from '#lib/ui/Radio.svelte';
	import Switch from '#lib/ui/Switch.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import { categoryInk } from './categoryColour';
	import type { VariationDraft } from './exerciseDraft';
	import LinesInput from './LinesInput.svelte';
	import MuscleRoles from './MuscleRoles.svelte';

	type Props = {
		variation: VariationDraft;
		/** The id of the default variation, shared by every row's Default radio. */
		defaultId: string;
		defaultGroupName: string;
		category: ExerciseCategory;
		/** The exercise's muscles plus this variation's additions. */
		trains: Muscles;
		isNew: boolean;
		onremove: () => void;
	};

	let {
		variation = $bindable(),
		defaultId = $bindable(),
		defaultGroupName,
		category,
		trains,
		isNew,
		onremove
	}: Props = $props();

	let nameInput: HTMLInputElement | undefined = $state();

	onMount(() => {
		if (isNew) nameInput?.focus();
	});
</script>

<Collapse
	title={variation.name || 'New variation'}
	summary={musclesLabel(trains)}
	badge={variation.id === defaultId ? 'Default' : undefined}
	group="variations"
	open={isNew}
	titleClass="py-3"
>
	{#snippet mark()}
		<BodyFigure levels={muscleLevels(trains)} class={['h-14 shrink-0', categoryInk(category)]} />
	{/snippet}

	<Field label="Variation name">
		<Input
			bind:element={nameInput}
			bind:value={variation.name}
			required
			maxlength={60}
			class="w-full"
		/>
	</Field>

	<div>
		<Radio label="Default" name={defaultGroupName} value={variation.id} bind:group={defaultId} />
		<Switch label="Done on each side" bind:checked={variation.perSide} />
	</div>

	<Field label="How to">
		<Textarea bind:value={variation.howTo} maxlength={500} rows={3} />
	</Field>

	<LinesInput label="Tips" itemLabel="Tip" kind="tip" maxLength={120} bind:lines={variation.tips} />
	<LinesInput
		label="Avoid"
		itemLabel="Line"
		kind="avoid"
		maxLength={120}
		bind:lines={variation.avoid}
	/>

	<div class="space-y-2">
		<p class="font-semibold">Extra muscles</p>
		<MuscleRoles bind:roles={variation.addsMuscles} />
	</div>

	{#if variation.id !== defaultId}
		<Button variant="secondary" size="compact" onclick={onremove}>Remove variation</Button>
	{/if}
</Collapse>
