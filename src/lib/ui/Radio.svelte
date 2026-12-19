<script lang="ts">
	type Props = { label: string; name: string; value: string; group: string };

	let { label, name, value, group = $bindable() }: Props = $props();
</script>

<label class="flex min-h-11 items-center gap-3">
	<input type="radio" {name} {value} bind:group class="radio" />
	<span class="font-medium">{label}</span>
</label>
