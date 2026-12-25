<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import UpdatePrompt from '#lib/features/appUpdate/UpdatePrompt.svelte';
	import NavBar from '#lib/ui/NavBar.svelte';
	import { BookOpen, ChartColumn, Dumbbell, History, House, Settings } from '@lucide/svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const navItems = [
		{ href: resolve('/(app)'), label: 'Home', icon: House },
		{ href: resolve('/(app)/workouts'), label: 'Workouts', icon: Dumbbell },
		{ href: resolve('/(app)/library/exercises'), label: 'Exercises', icon: BookOpen },
		{ href: resolve('/(app)/history'), label: 'History', icon: History },
		{ href: resolve('/(app)/stats'), label: 'Stats', icon: ChartColumn },
		{ href: resolve('/(app)/settings'), label: 'Settings', icon: Settings }
	];

	// A tab stays current on its pages further down ("/library/exercises/halo"); Home only on "/".
	function isCurrent(href: string): boolean {
		const path = page.url.pathname;
		return path === href || (href !== resolve('/(app)') && path.startsWith(`${href}/`));
	}
</script>

<div class="min-h-dvh pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:flex">
	<NavBar
		label="Main"
		items={navItems.map((item) => ({ ...item, current: isCurrent(item.href) }))}
	/>

	<div class="min-w-0 flex-1 pb-[calc(--spacing(18)+env(safe-area-inset-bottom))] md:pb-0">
		{@render children()}
	</div>
</div>

<!-- Not on the workout page: an update never interrupts a set. -->
<UpdatePrompt />
