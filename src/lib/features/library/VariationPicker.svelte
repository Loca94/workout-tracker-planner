<script lang="ts">
	import type { Variation } from '#lib/model/exercise.ts';

	type Props = { variations: Variation[]; value: string };

	let { variations, value = $bindable() }: Props = $props();

	const name = $props.id();
</script>

<div role="radiogroup" aria-label="Variation" class="flex flex-wrap gap-2">
	{#each variations as variation (variation.id)}
		<label
			class="btn relative h-auto min-h-11 rounded-full border-current/40 bg-transparent py-1 text-current has-checked:border-base-100 has-checked:bg-base-100 has-checked:text-base-content has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
		>
			<input
				type="radio"
				{name}
				value={variation.id}
				bind:group={value}
				class="absolute inset-0 size-full cursor-pointer opacity-0"
			/>
			{variation.name}
		</label>
	{/each}
</div>
