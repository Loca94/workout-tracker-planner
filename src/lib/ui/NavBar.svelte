<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { LucideIcon } from '@lucide/svelte';

	type Item = { label: string; icon: LucideIcon; href: ResolvedPathname; current: boolean };
	type Props = { label: string; items: Item[] };

	let { label, items }: Props = $props();
</script>

<!-- A bar at the bottom of a phone, a rail on the left of a wider screen. -->
<nav
	aria-label={label}
	class="fixed inset-x-0 bottom-0 z-30 border-t border-base-content/10 bg-base-100 pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:w-20 md:shrink-0 md:border-t-0 md:border-r"
>
	<ul class="flex md:flex-col md:gap-1 md:py-3">
		{#each items as item (item.href)}
			<li class="min-w-0 flex-1 md:flex-none">
				<!-- The href type only accepts paths returned by resolve(), which the lint rule can't see. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={item.href}
					aria-current={item.current ? 'page' : undefined}
					class="group flex h-18 flex-col items-center justify-center gap-1"
				>
					<span
						class={[
							'grid h-8 w-full max-w-14 place-items-center rounded-full transition-colors',
							item.current ? 'bg-primary text-primary-content' : 'group-hover:bg-well'
						]}
					>
						<item.icon aria-hidden="true" class="size-6" />
					</span>
					<span class="text-xs leading-none font-semibold font-stretch-[80%]">{item.label}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>
