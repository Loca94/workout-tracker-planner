<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		/** Shown under the title, open or closed. */
		summary: string;
		/** Opening one closes the others of the same group. */
		group: string;
		titleClass?: string;
		ontoggle?: (open: boolean) => void;
		children: Snippet;
	};

	let { title, summary, group, titleClass, ontoggle, children }: Props = $props();
</script>

<details
	name={group}
	aria-label={title}
	class="collapse-arrow collapse border border-base-300 bg-base-100"
	ontoggle={(event) => ontoggle?.(event.currentTarget.open)}
>
	<summary class={['collapse-title', titleClass]}>
		<span class="block font-semibold">{title}</span>
		<span class="block text-sm text-base-content/70">{summary}</span>
	</summary>
	<div class="collapse-content space-y-4">{@render children()}</div>
</details>
