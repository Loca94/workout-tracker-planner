<script lang="ts">
	import { Check, X } from '@lucide/svelte';

	let { kind }: { kind: 'tip' | 'avoid' } = $props();
</script>

<span
	aria-hidden="true"
	class={[
		'grid size-6 shrink-0 place-items-center rounded-full',
		kind === 'tip' ? 'bg-success text-success-content' : 'bg-error text-error-content'
	]}
>
	{#if kind === 'tip'}
		<Check class="size-4" strokeWidth={3} />
	{:else}
		<X class="size-4" strokeWidth={3} />
	{/if}
</span>
