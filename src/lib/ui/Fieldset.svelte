<script lang="ts">
	import type { Snippet } from 'svelte';

	let { legend, children }: { legend: string; children: Snippet } = $props();
</script>

<fieldset>
	<legend class="text-lg font-bold">{legend}</legend>
	<div class="mt-3 space-y-4">{@render children()}</div>
</fieldset>
