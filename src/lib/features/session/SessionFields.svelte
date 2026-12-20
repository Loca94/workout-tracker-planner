<script lang="ts">
	import { NOTES_MAX_LENGTH, RPE_VALUES } from '#lib/model/session.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import type { SavedSession } from './savedSession.svelte';
	import { withLoad } from './sessionEdits';

	let { record }: { record: SavedSession } = $props();

	const session = $derived(record.current);

	function toggleRpe(rpe: number): void {
		record.change({ ...session, rpe: session.rpe === rpe ? undefined : rpe });
	}
</script>

<div class="flex w-full flex-col gap-4 text-left">
	<div role="group" aria-labelledby="rpe-label" class="space-y-1">
		<span id="rpe-label" class="font-medium">How hard was it? (RPE)</span>
		<div class="flex gap-2">
			{#each RPE_VALUES as rpe (rpe)}
				<Chip class="flex-1" selected={session.rpe === rpe} onclick={() => toggleRpe(rpe)}>
					{rpe}
				</Chip>
			{/each}
		</div>
		<p class="flex justify-between text-sm opacity-70"><span>Easy</span><span>All out</span></p>
	</div>

	<Field label="Notes">
		<Textarea
			rows={3}
			maxlength={NOTES_MAX_LENGTH}
			value={session.notes ?? ''}
			oninput={(event) =>
				record.change({ ...session, notes: event.currentTarget.value || undefined })}
		/>
	</Field>

	<Disclosure label="Change loads">
		<div class="flex flex-col gap-3">
			{#each session.played.items as item, index (index)}
				<Stepper
					label="{item.variationName} (kg)"
					min={0}
					max={200}
					step={2}
					bind:value={() => item.loadKg ?? 0, (kg) => record.change(withLoad(session, index, kg))}
				/>
			{/each}
		</div>
	</Disclosure>
</div>
