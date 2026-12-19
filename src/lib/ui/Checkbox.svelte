<script lang="ts">
	type Props = { label: string; checked: boolean };

	let { label, checked = $bindable() }: Props = $props();
</script>

<label class="flex min-h-11 items-center gap-3">
	<input type="checkbox" bind:checked class="checkbox" />
	<span class="font-medium">{label}</span>
</label>
