<script lang="ts" module>
	import type { ResolvedPathname } from '$app/types';

	export type MenuItem = { text: string; label: string } & (
		{ href: ResolvedPathname } | { onclick: () => void }
	);
</script>

<script lang="ts">
	import { Ellipsis } from '@lucide/svelte';

	type Props = { label: string; items: MenuItem[]; class?: string };

	let { label, items, class: className }: Props = $props();

	const id = $props.id();
	let menu: HTMLUListElement;

	function choose(action: () => void): void {
		menu.hidePopover();
		action();
	}
</script>

<button
	type="button"
	class={['btn px-4 btn-xl', className]}
	aria-label={label}
	popovertarget={id}
	style="anchor-name:--{id}"
>
	<Ellipsis aria-hidden="true" />
</button>
<ul
	bind:this={menu}
	{id}
	popover
	class="menu dropdown dropdown-end w-48 rounded-box border border-base-300 bg-base-100 shadow-md [position-try-fallbacks:flip-block]"
	style="position-anchor:--{id}"
>
	{#each items as item (item.label)}
		<li>
			{#if 'href' in item}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={item.href} aria-label={item.label} class="min-h-14 content-center text-base">
					{item.text}
				</a>
			{:else}
				<button
					type="button"
					aria-label={item.label}
					class="min-h-14 content-center text-base"
					onclick={() => choose(item.onclick)}
				>
					{item.text}
				</button>
			{/if}
		</li>
	{/each}
</ul>
