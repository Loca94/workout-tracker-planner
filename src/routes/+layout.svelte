<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { pwaInfo } from 'virtual:pwa-info';
	import { applyStarterData } from '#lib/storage/starterData.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		void applyStarterData();
	});
</script>

<svelte:head>
	{#if pwaInfo}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- a fixed tag the PWA plugin builds -->
		{@html pwaInfo.webManifest.linkTag}
	{/if}
</svelte:head>

{@render children()}
