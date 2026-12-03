<script lang="ts">
	import { resolve } from '$app/paths';
	import Card from '#lib/ui/Card.svelte';

	const pages = [
		{
			href: resolve('/dev/timeline'),
			title: 'Timeline inspector',
			description: 'Segments and alerts the engine builds for each sample workout.'
		},
		{
			href: resolve('/dev/ui'),
			title: 'UI primitives',
			description: 'Every variant of the ui/ components and the phase colours.'
		}
	];
</script>

<svelte:head>
	<title>Dev pages</title>
</svelte:head>

<main class="mx-auto max-w-2xl space-y-4 p-4">
	<h1 class="text-2xl font-bold">Dev pages</h1>
	<p class="text-muted">Debug pages, hidden in production.</p>

	<ul class="space-y-3">
		{#each pages as page (page.href)}
			<li>
				<a
					href={page.href}
					class="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
				>
					<Card>
						<p class="font-semibold text-accent">{page.title}</p>
						<p class="text-sm text-muted">{page.description}</p>
					</Card>
				</a>
			</li>
		{/each}
	</ul>
</main>
