<script lang="ts">
	import type { Snippet } from 'svelte';
	import Bell from '#lib/features/bell/Bell.svelte';
	import BodyFigure from '#lib/features/body/BodyFigure.svelte';
	import { muscleLevels } from '#lib/features/body/muscleLevels.ts';
	import { muscleLabel } from '#lib/format/muscleLabel.ts';
	import type { MuscleGroup, Muscles } from '#lib/model/muscles.ts';

	type Props = {
		loadKg: number | undefined;
		muscles: Muscles;
		onpick?: (group: MuscleGroup) => void;
		/** Below the muscles. */
		children?: Snippet;
	};

	let { loadKg, muscles, onpick, children }: Props = $props();
</script>

{#snippet group(label: string, groups: MuscleGroup[], swatch: string)}
	{#if groups.length > 0}
		<div>
			<dt class="flex items-center gap-2 text-sm font-medium">
				<span class={['size-3 rounded-xs bg-current', swatch]}></span>{label}
			</dt>
			<dd class="leading-snug font-semibold min-[23rem]:text-lg">
				{groups.map(muscleLabel).join(', ')}
			</dd>
		</div>
	{/if}
{/snippet}

<div class="flex items-end gap-4 lg:min-h-64 lg:flex-1 lg:items-center lg:gap-8">
	<BodyFigure
		levels={muscleLevels(muscles)}
		{onpick}
		class="w-3/5 max-w-56 lg:max-h-full lg:max-w-none"
	/>
	<div class="flex min-w-0 flex-1 flex-col gap-3 lg:gap-5">
		{#if loadKg !== undefined}
			<Bell kg={loadKg} class="h-18 self-start lg:h-28" />
		{/if}
		<dl class="space-y-3">
			{@render group('Primary', muscles.primary, '')}
			{@render group('Secondary', muscles.secondary, 'opacity-50')}
		</dl>
		{@render children?.()}
	</div>
</div>
