<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & { element?: HTMLInputElement };

	let { value = $bindable(), element = $bindable(), class: className, ...rest }: Props = $props();
</script>

<input bind:this={element} bind:value class={['input text-base input-xl', className]} {...rest} />
