<script lang="ts">
	import { onMount } from 'svelte';
	import { musclesLabel } from '#lib/format/musclesLabel.ts';
	import type { Muscles } from '#lib/model/muscles.ts';
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Fieldset from '#lib/ui/Fieldset.svelte';
	import Input from '#lib/ui/Input.svelte';
	import Radio from '#lib/ui/Radio.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import type { VariationDraft } from './exerciseDraft';
	import LinesInput from './LinesInput.svelte';
	import MuscleRoles from './MuscleRoles.svelte';

	type Props = {
		variation: VariationDraft;
		/** The id of the default variation, shared by every row's Default radio. */
		defaultId: string;
		defaultGroupName: string;
		/** The exercise's muscles plus this variation's additions. */
		trains: Muscles;
		focusName: boolean;
		onremove: () => void;
	};

	let {
		variation = $bindable(),
		defaultId = $bindable(),
		defaultGroupName,
		trains,
		focusName,
		onremove
	}: Props = $props();

	let nameInput: HTMLInputElement | undefined = $state();

	onMount(() => {
		if (focusName) nameInput?.focus();
	});
</script>

<Fieldset legend={variation.name || 'New variation'}>
	<Field label="Variation name">
		<Input
			bind:element={nameInput}
			bind:value={variation.name}
			required
			maxlength={60}
			class="w-full"
		/>
	</Field>

	<div class="flex flex-wrap gap-x-6">
		<Radio label="Default" name={defaultGroupName} value={variation.id} bind:group={defaultId} />
		<Checkbox label="Done on each side" bind:checked={variation.perSide} />
	</div>

	<Field label="How to">
		<Textarea bind:value={variation.howTo} maxlength={500} rows={2} />
	</Field>

	<LinesInput label="Tips" itemLabel="Tip" maxLength={120} bind:lines={variation.tips} />
	<LinesInput label="Avoid" itemLabel="Line" maxLength={120} bind:lines={variation.avoid} />

	<div class="space-y-3">
		<p class="font-medium">Extra muscles</p>
		<MuscleRoles bind:roles={variation.addsMuscles} />
		<p class="text-sm text-base-content/70">Trains: {musclesLabel(trains)}</p>
	</div>

	{#if variation.id !== defaultId}
		<Button variant="secondary" size="compact" onclick={onremove}>Remove variation</Button>
	{/if}
</Fieldset>
