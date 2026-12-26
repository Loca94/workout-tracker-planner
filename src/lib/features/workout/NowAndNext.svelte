<script lang="ts">
	import ItemLine from '#lib/features/bell/ItemLine.svelte';
	import type { TimerView } from './timerView';

	let { view }: { view: TimerView } = $props();

	// Sized by the screen's height, so there is room left for the digits.
	const big =
		'text-[clamp(1.5rem,min(4.5dvh,9.5vw),3.5rem)]/tight font-bold lg:text-[clamp(1.5rem,6dvh,3.75rem)]/tight';
	const small =
		'text-[clamp(1rem,min(2.6dvh,5.2vw),2rem)]/tight lg:text-[clamp(1rem,3dvh,1.75rem)]/tight';
	const spacing = 'space-y-4 sideways:space-y-2';
</script>

{#if view.current}
	<div class="grid gap-4 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-10 sideways:gap-2">
		<div class={[big, spacing]}>
			{#if view.side}<p>{view.side}</p>{/if}
			<ItemLine item={view.current} />
		</div>
		<div class={[small, spacing]}>
			{#if view.tips}
				<ul aria-label="Tips" class="list-disc space-y-1 pl-5 [@media(max-height:40rem)]:hidden">
					{#each view.tips as tip, index (index)}
						<li>{tip}</li>
					{/each}
				</ul>
			{/if}
			{#if view.next}
				<div class="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-2">
					<p>Next</p>
					<ItemLine item={view.next} />
				</div>
			{/if}
		</div>
	</div>
{:else if view.next}
	<div class={[big, spacing]}>
		<p>Up next</p>
		<ItemLine item={view.next} />
	</div>
{/if}
