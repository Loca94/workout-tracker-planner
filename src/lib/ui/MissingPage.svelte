<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import ButtonLink from './ButtonLink.svelte';
	import PosterTitle from './PosterTitle.svelte';

	// For an address that leads nowhere, such as something deleted: says so, and offers a way on.
	type Props = { title: string; href: ResolvedPathname; linkLabel: string };

	let { title, href, linkLabel }: Props = $props();
</script>

<main class="max-w-2xl space-y-8 p-4 pt-[20dvh] md:p-8 md:pt-[25dvh]">
	<PosterTitle text={title} />
	<ButtonLink {href}>{linkLabel}</ButtonLink>
</main>
