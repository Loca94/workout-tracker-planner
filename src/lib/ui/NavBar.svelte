<script lang="ts">
	import type { ResolvedPathname } from '$app/types';

	type Item = { href: ResolvedPathname; label: string; current: boolean };
	type Props = { label: string; items: Item[]; action: { label: string; onclick: () => void } };

	let { label, items, action }: Props = $props();

	const itemClass = 'min-h-14 content-center items-center justify-center text-base';
</script>

<nav
	aria-label={label}
	class="fixed inset-x-0 bottom-0 z-10 bg-base-200 md:sticky md:top-0 md:h-dvh md:w-36 md:shrink-0"
>
	<ul class="menu menu-horizontal w-full flex-nowrap gap-1 md:menu-vertical">
		{#each items as item (item.href)}
			<li class="flex-1 md:flex-none">
				<!-- The href type only accepts paths returned by resolve(), which the lint rule can't see. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={item.href}
					aria-current={item.current ? 'page' : undefined}
					class={[itemClass, item.current && 'menu-active']}
				>
					{item.label}
				</a>
			</li>
		{/each}
		<li class="flex-1 md:flex-none">
			<button type="button" class={itemClass} onclick={action.onclick}>{action.label}</button>
		</li>
	</ul>
</nav>
