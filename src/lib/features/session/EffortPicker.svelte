<script lang="ts">
	import { RPE_VALUES } from '#lib/model/session.ts';

	type Props = { value: number | undefined; onpick: (rpe: number | undefined) => void };

	let { value, onpick }: Props = $props();

	const labelId = $props.id();
</script>

<div role="group" aria-labelledby={labelId}>
	<p id={labelId} class="font-semibold">How hard was it? (RPE)</p>
	<div class="mt-2 flex items-end gap-1.5">
		{#each RPE_VALUES as rpe (rpe)}
			<button
				type="button"
				aria-pressed={value === rpe}
				class={[
					'btn flex-1 items-end rounded-field pb-2.5 text-2xl type-number',
					rpe <= (value ?? 0) ? 'btn-primary' : 'btn-quiet'
				]}
				style:height="{2.25 + rpe * 0.75}rem"
				onclick={() => onpick(value === rpe ? undefined : rpe)}
			>
				{rpe}
			</button>
		{/each}
	</div>
	<p class="mt-1 flex justify-between text-sm opacity-70">
		<span>Easy</span><span>All out</span>
	</p>
</div>
