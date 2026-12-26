<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		/** Shown under the title, open or closed. */
		summary: string;
		/** Opening one closes the others of the same group. */
		group?: string;
		open?: boolean;
		/** Before the title. */
		mark?: Snippet;
		/** After the title. */
		badge?: string;
		titleClass?: string;
		ontoggle?: (open: boolean) => void;
		children: Snippet;
	};

	let {
		title,
		summary,
		group,
		open = $bindable(false),
		mark,
		badge,
		titleClass,
		ontoggle,
		children
	}: Props = $props();

	// The browser refuses to save but can't point at an invalid field while it's hidden.
	function reveal(event: Event & { currentTarget: HTMLDetailsElement }): void {
		event.currentTarget.open = true;
	}
</script>

<details
	name={group}
	bind:open
	aria-label={title}
	class="collapse-arrow collapse bg-card"
	ontoggle={(event) => ontoggle?.(event.currentTarget.open)}
	oninvalidcapture={reveal}
>
	<summary class={['collapse-title', titleClass]}>
		<span class="flex items-center gap-3">
			{@render mark?.()}
			<span class="min-w-0">
				<span class="block text-lg leading-snug font-semibold">
					{title}
					{#if badge}<span class="ml-1 badge align-middle badge-sm badge-primary">{badge}</span
						>{/if}
				</span>
				<span class="block text-sm text-base-content/70">{summary}</span>
			</span>
		</span>
	</summary>
	<div class="collapse-content space-y-5">{@render children()}</div>
</details>
