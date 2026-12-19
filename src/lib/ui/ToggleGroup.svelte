<script lang="ts" generics="T extends string">
	type Option = { value: T; label: string };
	type Props = { label: string; options: Option[]; value: T };

	let { label, options, value = $bindable() }: Props = $props();

	const id = $props.id();
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
	<span id="{id}-label" class="font-medium">{label}</span>
	<div role="radiogroup" aria-labelledby="{id}-label" class="join">
		{#each options as option (option.value)}
			<input
				type="radio"
				name={id}
				value={option.value}
				bind:group={value}
				aria-label={option.label}
				class="btn join-item min-h-11"
			/>
		{/each}
	</div>
</div>
