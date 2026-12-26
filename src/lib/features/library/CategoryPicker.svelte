<script lang="ts">
	import { categoryLabel } from '#lib/format/categoryLabel.ts';
	import { EXERCISE_CATEGORIES, type ExerciseCategory } from '#lib/model/exercise.ts';
	import { categoryInk, categoryPanel } from './categoryColour';

	let { category = $bindable() }: { category: ExerciseCategory } = $props();

	const id = $props.id();
</script>

<div class="space-y-2">
	<p {id} class="font-semibold">Category</p>
	<div role="radiogroup" aria-labelledby={id} class="flex flex-wrap gap-2">
		{#each EXERCISE_CATEGORIES as option (option)}
			{@const isChosen = category === option}
			<label
				class={[
					'btn relative min-h-11 rounded-full px-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
					isChosen ? categoryPanel(option) : 'btn-quiet'
				]}
			>
				<input
					type="radio"
					name={id}
					value={option}
					bind:group={category}
					class="absolute inset-0 size-full cursor-pointer opacity-0"
				/>
				<span class={['size-3 rounded-xs bg-current', !isChosen && categoryInk(option)]}></span>
				{categoryLabel(option)}
			</label>
		{/each}
	</div>
</div>
