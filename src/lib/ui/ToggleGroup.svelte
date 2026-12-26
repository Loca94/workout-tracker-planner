<script lang="ts" generics="T extends string">
	type Option = { value: T; label: string };
	type Props = {
		label: string;
		options: Option[];
		value: T;
		hideLabel?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable(),
		hideLabel = false,
		disabled = false
	}: Props = $props();

	const id = $props.id();
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
	<span id="{id}-label" class={['font-medium', hideLabel && 'sr-only']}>{label}</span>
	<div role="radiogroup" aria-labelledby="{id}-label" class="join">
		{#each options as option (option.value)}
			<input
				type="radio"
				name={id}
				value={option.value}
				bind:group={value}
				aria-label={option.label}
				{disabled}
				class="btn join-item min-h-11 btn-quiet checked:bg-primary checked:text-primary-content"
			/>
		{/each}
	</div>
</div>
