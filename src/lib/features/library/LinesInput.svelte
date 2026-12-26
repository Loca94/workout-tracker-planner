<script lang="ts">
	import { Plus, Trash2 } from '@lucide/svelte';
	import { tick } from 'svelte';
	import Button from '#lib/ui/Button.svelte';
	import Input from '#lib/ui/Input.svelte';
	import GuideMark from './GuideMark.svelte';

	type Props = {
		label: string;
		itemLabel: string;
		kind: 'tip' | 'avoid';
		lines: string[];
		maxLength: number;
	};

	let { label, itemLabel, kind, lines = $bindable(), maxLength }: Props = $props();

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
	<p id={labelId} class="font-semibold">{label}</p>
	{#each lines as line, index (index)}
		<div class="flex items-center gap-2">
			<GuideMark {kind} />
			<Input
				bind:element={inputs[index]}
				value={line}
				oninput={(event) => (lines[index] = event.currentTarget.value)}
				aria-label="{itemLabel} {index + 1}"
				maxlength={maxLength}
				class="min-w-0 flex-1"
			/>
			<Button
				variant="ghost"
				size="compact"
				aria-label="Remove {itemLabel.toLowerCase()} {index + 1}"
				onclick={() => remove(index)}
			>
				<Trash2 aria-hidden="true" class="size-5" />
			</Button>
		</div>
	{/each}
	<button type="button" class="btn min-h-11 btn-quiet" onclick={add}>
		<Plus aria-hidden="true" class="-ml-1 size-5" /> Add {itemLabel.toLowerCase()}
	</button>
</div>
