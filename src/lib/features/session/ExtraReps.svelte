<script lang="ts">
	import Stepper from '#lib/ui/Stepper.svelte';
	import type { SavedSession } from './savedSession.svelte';
	import { withExtraReps } from './sessionEdits';

	let { record }: { record: SavedSession } = $props();

	const result = $derived(record.current.result);
</script>

{#if result.kind === 'rounds'}
	<Stepper
		label="Extra reps"
		bind:value={
			() => result.extraReps, (reps) => record.change(withExtraReps(record.current, reps))
		}
	/>
{/if}
