<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { LucideIcon } from '@lucide/svelte';

	type Item = { label: string; icon: LucideIcon; href: ResolvedPathname; current: boolean };
	type Props = { label: string; items: Item[] };

	let { label, items }: Props = $props();

	const itemClass = 'min-h-14 content-center items-center justify-center px-0 md:px-3';
</script>

<nav
	aria-label={label}
	class="fixed inset-x-0 bottom-0 z-10 bg-card pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:w-20 md:shrink-0"
>
	<ul class="menu menu-horizontal w-full flex-nowrap gap-1 md:menu-vertical">
		{#each items as item (item.href)}
			<li class="flex-1 md:flex-none">
				<!-- The href type only accepts paths returned by resolve(), which the lint rule can't see. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={item.href}
					aria-current={item.current ? 'page' : undefined}
					aria-label={item.label}
					title={item.label}
					class={[itemClass, item.current && 'menu-active']}
				>
					<item.icon class="size-6" />
				</a>
			</li>
		{/each}
	</ul>
</nav>
