<script lang="ts">
	import Bell from '#lib/features/bell/Bell.svelte';
	import { NOTES_MAX_LENGTH } from '#lib/model/session.ts';
	import Disclosure from '#lib/ui/Disclosure.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Stepper from '#lib/ui/Stepper.svelte';
	import Textarea from '#lib/ui/Textarea.svelte';
	import EffortPicker from './EffortPicker.svelte';
	import type { SavedSession } from './savedSession.svelte';
	import { withLoad } from './sessionEdits';

	let { record }: { record: SavedSession } = $props();

	const session = $derived(record.current);
</script>

{#snippet load(kg: number)}
	{#if kg === 0}0{:else}<Bell {kg} class="h-13" />{/if}
{/snippet}

<div class="space-y-8">
	<EffortPicker value={session.rpe} onpick={(rpe) => record.change({ ...session, rpe })} />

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
		<div class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">
			{#each session.played.items as item, index (index)}
				<Stepper
					label="{item.variationName} (kg)"
					min={0}
					max={200}
					step={2}
					display={load}
					bind:value={() => item.loadKg ?? 0, (kg) => record.change(withLoad(session, index, kg))}
				/>
			{/each}
		</div>
	</Disclosure>
</div>
