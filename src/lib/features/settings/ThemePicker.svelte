<script lang="ts">
	import { Play } from '@lucide/svelte';
	import { THEME_CHOICES, type ThemeChoice } from '#lib/ui/theme.ts';

	let { theme = $bindable() }: { theme: ThemeChoice } = $props();

	const name = $props.id();

	const labels: Record<ThemeChoice, string> = {
		auto: 'Auto',
		pastel: 'Pastel',
		forest: 'Forest',
		aqua: 'Aqua'
	};
	const blocks = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-primary', 'bg-secondary'];
</script>

{#snippet preview(shown: string, corner = '')}
	<span
		data-theme={shown}
		class={[
			'absolute inset-0 flex flex-col justify-between bg-base-100 p-3 text-base-content sm:p-4',
			corner
		]}
	>
		<span class="flex items-center justify-between">
			<span class="text-3xl type-number">09:00</span>
			<span class="grid size-9 place-items-center rounded-full bg-primary text-primary-content">
				<Play class="size-4 translate-x-px" fill="currentColor" />
			</span>
		</span>
		<span class="flex h-6 gap-0.5">
			{#each blocks as block, index (index)}<span class={['flex-1 rounded-xs', block]}
				></span>{/each}
		</span>
	</span>
{/snippet}

<div role="radiogroup" aria-label="Colours" class="grid grid-cols-2 gap-4 sm:grid-cols-4">
	{#each THEME_CHOICES as choice (choice)}
		<label class="relative">
			<input
				type="radio"
				{name}
				value={choice}
				bind:group={theme}
				class="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
			/>
			<span
				aria-hidden="true"
				class="relative block aspect-3/2 overflow-hidden rounded-box border border-base-content/20 outline-offset-3 outline-kettlebell peer-checked:outline-3 peer-focus-visible:outline-3"
			>
				{#if choice === 'auto'}
					{@render preview('pastel')}
					{@render preview('forest', '[clip-path:polygon(100%_0,0_100%,100%_100%)]')}
				{:else}
					{@render preview(choice)}
				{/if}
			</span>
			<span class="mt-2 block font-medium peer-checked:font-bold">{labels[choice]}</span>
		</label>
	{/each}
</div>
