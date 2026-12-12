<script lang="ts" generics="T extends string">
	type Option = { value: T; label: string };
	type Props = { label: string; options: Option[]; value: T };

	let { label, options, value = $bindable() }: Props = $props();

	const id = $props.id();
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
	<span id="{id}-label" class="font-medium">{label}</span>
	<div role="radiogroup" aria-labelledby="{id}-label" class="flex rounded bg-surface-raised p-1">
		{#each options as option (option.value)}
			<label
				class={[
					'flex min-h-11 cursor-pointer items-center rounded px-3 text-sm font-medium select-none',
					'has-focus-visible:outline-2 has-focus-visible:outline-accent',
					value === option.value ? 'bg-surface text-accent shadow' : 'text-muted'
				]}
			>
				<input type="radio" name={id} value={option.value} bind:group={value} class="sr-only" />
				{option.label}
			</label>
		{/each}
	</div>
</div>
