<script lang="ts">
	import type { SavedSession } from './savedSession.svelte';

	let { record }: { record: SavedSession } = $props();
</script>

<p role="status" class="text-sm opacity-70">
	{#if record.saved}
		Saved
	{:else if record.saved === false}
		Couldn't save this session
	{/if}
</p>
