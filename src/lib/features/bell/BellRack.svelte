<script lang="ts">
	import { distinctLoads } from '#lib/model/loads.ts';
	import Bell from './Bell.svelte';

	type Props = { items: { loadKg?: number }[]; class: string };

	let { items, class: bellClass }: Props = $props();
</script>

<!-- Every kettlebell to take off the rack. -->
<div class="flex flex-wrap items-end gap-0.5">
	{#each distinctLoads(items) as kg (kg)}
		<Bell {kg} class={bellClass} />
	{/each}
</div>
