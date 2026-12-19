<script lang="ts">
	import { onMount } from 'svelte';
	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';
	import ToggleGroup from './ToggleGroup.svelte';
	import { applyTheme, savedTheme, THEME_CHOICES, type ThemeChoice } from './theme';

	let { open = $bindable() }: { open: boolean } = $props();

	const labels: Record<ThemeChoice, string> = {
		auto: 'Auto',
		pastel: 'Pastel',
		forest: 'Forest',
		aqua: 'Aqua'
	};
	const options = THEME_CHOICES.map((value) => ({ value, label: labels[value] }));

	let choice: ThemeChoice = $state('auto');

	onMount(() => {
		choice = savedTheme();
	});

	function pick(next: ThemeChoice): void {
		choice = next;
		applyTheme(next);
	}
</script>

<Dialog bind:open title="Theme">
	<ToggleGroup label="Colours" {options} bind:value={() => choice, pick} />
	<p class="mt-3 text-sm">
		Auto follows your device: Pastel when it's light, Forest when it's dark.
	</p>
	{#snippet actions()}
		<Button onclick={() => (open = false)}>Close</Button>
	{/snippet}
</Dialog>
