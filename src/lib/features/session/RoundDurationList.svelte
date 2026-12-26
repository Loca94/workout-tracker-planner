<script lang="ts">
	import { roundDurationRows } from './roundDurationRows';

	type Props = { durationsMs: number[]; barClass?: string };

	let { durationsMs, barClass = 'bg-chart' }: Props = $props();
</script>

<ol aria-label="Round durations" class="space-y-3">
	{#each roundDurationRows(durationsMs) as row (row.round)}
		<li>
			<p class="flex items-baseline gap-2">
				<span class="font-medium">Round {row.round}</span>
				{#if row.note}<span class="text-sm opacity-70">{row.note}</span>{/if}
				<span class="ml-auto text-xl type-number">{row.time}</span>
			</p>
			<div class="mt-1 h-2 rounded-xs bg-current/15">
				<div class={['h-full rounded-xs', barClass]} style:width="{row.share * 100}%"></div>
			</div>
		</li>
	{/each}
</ol>
