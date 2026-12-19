<script lang="ts">
	import { tick } from 'svelte';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';

	type Props = { label: string; itemLabel: string; lines: string[]; maxLength: number };

	let { label, itemLabel, lines = $bindable(), maxLength }: Props = $props();

	const labelId = $props.id();
	const inputs: HTMLInputElement[] = $state([]);

	async function add(): Promise<void> {
		lines = [...lines, ''];
		await tick();
		inputs[lines.length - 1]?.focus();
	}

	function remove(index: number): void {
		lines = lines.filter((_, at) => at !== index);
	}
</script>

<div role="group" aria-labelledby={labelId} class="space-y-2">
	<p id={labelId} class="font-medium">{label}</p>
	{#each lines as line, index (index)}
		<div class="flex gap-2">
			<Input
				bind:element={inputs[index]}
				value={line}
				oninput={(event) => (lines[index] = event.currentTarget.value)}
				aria-label="{itemLabel} {index + 1}"
				maxlength={maxLength}
				class="min-w-0 flex-1"
			/>
			<Button
				variant="secondary"
				size="compact"
				aria-label="Remove {itemLabel.toLowerCase()} {index + 1}"
				onclick={() => remove(index)}
			>
				Remove
			</Button>
		</div>
	{/each}
	<Button variant="secondary" size="compact" onclick={add}>Add {itemLabel.toLowerCase()}</Button>
</div>
