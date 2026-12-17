<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { applyStarterData } from '#lib/storage/starterData.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Screens read the database live, so they show the starter data once this finishes.
	onMount(() => {
		void applyStarterData();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
