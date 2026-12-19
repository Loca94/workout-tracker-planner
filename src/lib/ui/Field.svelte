<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<label class="block space-y-1">
	<span class="fieldset-legend text-base">{label}</span>
	{@render children()}
</label>
