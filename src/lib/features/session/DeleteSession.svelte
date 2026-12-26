<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Dialog from '#lib/ui/Dialog.svelte';
	import type { SavedSession } from './savedSession.svelte';

	type Props = { record: SavedSession; ondeleted: () => void };

	let { record, ondeleted }: Props = $props();

	let confirming = $state(false);

	async function remove(): Promise<void> {
		await record.delete();
		ondeleted();
	}
</script>

<button
	type="button"
	class="btn min-h-11 btn-ghost text-error-ink"
	onclick={() => (confirming = true)}
>
	Delete session
</button>

<Dialog bind:open={confirming} title="Delete this session?">
	It is removed from your history for good.
	{#snippet actions()}
		<Button variant="secondary" onclick={() => (confirming = false)}>Cancel</Button>
		<Button variant="danger" onclick={remove}>Delete</Button>
	{/snippet}
</Dialog>
