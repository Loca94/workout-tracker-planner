<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import NavBar from '#lib/ui/NavBar.svelte';
	import ThemeDialog from '#lib/ui/ThemeDialog.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const navItems = [
		{ href: resolve('/(app)'), label: 'Home' },
		{ href: resolve('/(app)/workouts'), label: 'Workouts' },
		{ href: resolve('/(app)/library/exercises'), label: 'Exercises' }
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
		action={{ label: 'Theme', onclick: () => (pickingTheme = true) }}
	/>

	<div class="min-w-0 flex-1 pb-18 md:pb-0">
		{@render children()}
	</div>
</div>

<ThemeDialog bind:open={pickingTheme} />
