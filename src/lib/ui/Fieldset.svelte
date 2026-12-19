<script lang="ts">
	import type { Snippet } from 'svelte';

	let { legend, children }: { legend: string; children: Snippet } = $props();
</script>

<fieldset class="fieldset gap-4 rounded-box border border-base-300 p-4 text-base">
	<legend class="fieldset-legend px-1 text-base">{legend}</legend>
	{@render children()}
</fieldset>
