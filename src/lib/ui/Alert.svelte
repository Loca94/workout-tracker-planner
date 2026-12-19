<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div role="alert" class="alert alert-soft alert-error">
	<div>{@render children()}</div>
</div>
