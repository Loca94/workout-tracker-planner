<script lang="ts">
	type Props = { label: string; checked: boolean };

	let { label, checked = $bindable() }: Props = $props();
</script>

<label class="flex min-h-11 cursor-pointer items-center justify-between gap-4">
	<span class="font-medium">{label}</span>
	<input type="checkbox" bind:checked class="toggle toggle-lg checked:toggle-success" />
</label>
