<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import NavBar from '#lib/ui/NavBar.svelte';
	import ThemeDialog from '#lib/ui/ThemeDialog.svelte';
	import { BookOpen, Dumbbell, History, House, Palette } from '@lucide/svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const navItems = [
		{ href: resolve('/(app)'), label: 'Home', icon: House },
		{ href: resolve('/(app)/workouts'), label: 'Workouts', icon: Dumbbell },
		{ href: resolve('/(app)/library/exercises'), label: 'Exercises', icon: BookOpen },
		{ href: resolve('/(app)/history'), label: 'History', icon: History }
	];

	let pickingTheme = $state(false);

	// A tab stays current on its pages further down ("/library/exercises/halo"); Home only on "/".
	function isCurrent(href: string): boolean {
		const path = page.url.pathname;
		return path === href || (href !== resolve('/(app)') && path.startsWith(`${href}/`));
	}
</script>

<div class="min-h-dvh md:flex">
	<NavBar
		label="Main"
		items={navItems.map((item) => ({ ...item, current: isCurrent(item.href) }))}
		action={{ label: 'Theme', icon: Palette, onclick: () => (pickingTheme = true) }}
	/>

	<div class="min-w-0 flex-1 pb-18 md:pb-0">
		{@render children()}
	</div>
</div>

<ThemeDialog bind:open={pickingTheme} />
