<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	type Props = { label: string; children: Snippet };

	let { label, children }: Props = $props();
</script>

<details class="group">
	<summary class="btn min-h-11 rounded-full">
		{label}
		<ChevronDown aria-hidden="true" class="size-4 group-open:rotate-180" />
	</summary>
	<div class="pt-2">{@render children()}</div>
</details>
