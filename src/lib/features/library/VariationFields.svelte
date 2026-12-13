<script lang="ts">
	import { onMount } from 'svelte';
	import { musclesLabel } from '#lib/format/musclesLabel.ts';
	import type { Muscles } from '#lib/model/muscles.ts';
	import Button from '#lib/ui/Button.svelte';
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

<fieldset class="space-y-4 rounded border border-muted/40 p-4">
	<legend class="px-1 font-semibold">{variation.name || 'New variation'}</legend>

	<label class="block space-y-1">
		<span class="font-medium">Variation name</span>
		<input
			bind:this={nameInput}
			bind:value={variation.name}
			required
			maxlength={60}
			class="min-h-12 w-full rounded border border-muted/40 px-3"
		/>
	</label>

	<div class="flex flex-wrap gap-x-6">
		<label class="flex min-h-11 items-center gap-3">
			<input
				type="radio"
				name={defaultGroupName}
				value={variation.id}
				bind:group={defaultId}
				class="size-5"
			/>
			<span class="font-medium">Default</span>
		</label>
		<label class="flex min-h-11 items-center gap-3">
			<input type="checkbox" bind:checked={variation.perSide} class="size-5" />
			<span class="font-medium">Done on each side</span>
		</label>
	</div>

	<label class="block space-y-1">
		<span class="font-medium">How to</span>
		<textarea
			bind:value={variation.howTo}
			maxlength={500}
			rows={2}
			class="w-full rounded border border-muted/40 p-3"></textarea>
	</label>

	<LinesInput label="Tips" itemLabel="Tip" maxLength={120} bind:lines={variation.tips} />
	<LinesInput label="Avoid" itemLabel="Line" maxLength={120} bind:lines={variation.avoid} />

	<div class="space-y-3">
		<p class="font-medium">Extra muscles</p>
		<MuscleRoles bind:roles={variation.addsMuscles} />
		<p class="text-sm text-muted">Trains: {musclesLabel(trains)}</p>
	</div>

	{#if variation.id !== defaultId}
		<Button variant="secondary" size="compact" onclick={onremove}>Remove variation</Button>
	{/if}
</fieldset>
