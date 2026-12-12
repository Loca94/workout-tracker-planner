<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const navItems = [
		{ href: resolve('/(app)'), label: 'Home' },
		{ href: resolve('/(app)/library/exercises'), label: 'Exercises' }
	];

	// A tab stays current on its pages further down ("/library/exercises/halo"); Home only on "/".
	function isCurrent(href: string): boolean {
		const path = page.url.pathname;
		return path === href || (href !== resolve('/(app)') && path.startsWith(`${href}/`));
	}
</script>

<div class="min-h-dvh md:flex">
	<nav
		aria-label="Main"
		class="fixed inset-x-0 bottom-0 border-t border-surface-raised bg-surface md:sticky md:top-0 md:h-dvh md:w-28 md:border-t-0 md:border-r"
	>
		<ul class="flex md:flex-col md:gap-1 md:p-2">
			{#each navItems as item (item.href)}
				{@const current = isCurrent(item.href)}
				<li class="flex-1 md:flex-none">
					<a
						href={item.href}
						aria-current={current ? 'page' : undefined}
						class={[
							'flex min-h-14 items-center justify-center rounded font-medium',
							'focus-visible:outline-2 focus-visible:outline-accent',
							current ? 'text-accent' : 'text-muted'
						]}
					>
						{item.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="flex-1 pb-14 md:pb-0">
		{@render children()}
	</div>
</div>
