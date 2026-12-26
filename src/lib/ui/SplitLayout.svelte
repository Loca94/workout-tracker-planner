<script lang="ts">
	import type { Snippet } from 'svelte';

	// For a page about one thing: the thing fills the panel, its details go beside it, or below on a phone.
	type Props = { panelClass: string; panel: Snippet; children: Snippet };

	let { panelClass, panel, children }: Props = $props();
</script>

<main class="lg:grid lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
	<div
		class={[
			'flex flex-col gap-5 rounded-b-4xl p-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:rounded-none lg:p-8',
			panelClass
		]}
	>
		{@render panel()}
	</div>

	<div class="flex w-full max-w-3xl flex-col gap-10 px-5 py-8 lg:p-12">
		{@render children()}
	</div>
</main>
