<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';

	type Option = { value: string; label: string };
	type Props = Omit<HTMLSelectAttributes, 'value'> & { options: Option[]; value: string };

	let { options, value = $bindable(), class: className, ...rest }: Props = $props();
</script>

<select bind:value class={['select text-base select-lg', className]} {...rest}>
	{#each options as option (option.value)}
		<option value={option.value}>{option.label}</option>
	{/each}
</select>
