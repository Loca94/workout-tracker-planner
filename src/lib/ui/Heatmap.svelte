<script lang="ts" module>
	export type HeatmapCell = {
		id: string;
		label: string;
		level: 0 | 1 | 2 | 3;
		faded: boolean;
		hidden: boolean;
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	// The cells fill the grid column by column, one row per row label.
	type Props = {
		cells: HeatmapCell[];
		columnLabels: string[];
		rowLabels: string[];
		currentId: string;
		selectedId: string;
		children?: Snippet;
	};

	let {
		cells,
		columnLabels,
		rowLabels,
		currentId,
		selectedId = $bindable(),
		children
	}: Props = $props();

	const LEVEL_CLASSES = ['bg-base-content/10', 'bg-chart/35', 'bg-chart/65', 'bg-chart'];

	const columns = $derived(`repeat(${columnLabels.length}, minmax(0, 1fr))`);
	const rows = $derived(`repeat(${rowLabels.length}, auto)`);
</script>

<div class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-xs text-base-content/70">
	<span></span>
	<div class="grid gap-1" style:grid-template-columns={columns}>
		{#each columnLabels as label, index (index)}
			<span class="w-0 whitespace-nowrap">{label}</span>
		{/each}
	</div>

	<div class="grid items-center gap-1" style:grid-template-rows="repeat({rowLabels.length}, 1fr)">
		{#each rowLabels as label, index (index)}
			<span>{index % 2 === 0 ? label : ''}</span>
		{/each}
	</div>
	<div
		class="grid grid-flow-col gap-1"
		style:grid-template-columns={columns}
		style:grid-template-rows={rows}
	>
		{#each cells as cell (cell.id)}
			<button
				type="button"
				aria-label={cell.label}
				aria-pressed={cell.id === selectedId}
				title={cell.label}
				class={[
					'aspect-square cursor-pointer rounded-sm',
					LEVEL_CLASSES[cell.level],
					cell.hidden && 'invisible',
					cell.faded && 'opacity-45',
					cell.id === currentId && 'outline-2 outline-offset-1 outline-base-content',
					cell.id === selectedId && cell.id !== currentId && 'outline-2 outline-primary'
				]}
				onclick={() => (selectedId = cell.id)}
			></button>
		{/each}
	</div>
</div>

<div class="flex flex-wrap items-center justify-between gap-3">
	<div>{@render children?.()}</div>
	<div class="flex items-center gap-1 text-xs text-base-content/70">
		Less
		{#each LEVEL_CLASSES as levelClass (levelClass)}
			<span class={['size-3 rounded-xs', levelClass]}></span>
		{/each}
		More
	</div>
</div>
