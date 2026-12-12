<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { applyExerciseSeed } from '#lib/storage/exerciseSeed.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Screens read the database live, so they show the new exercises once this finishes.
	onMount(() => {
		applyExerciseSeed().catch((error: unknown) => console.error('Exercise seed failed', error));
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
