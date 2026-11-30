<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.workout.name}</title>
</svelte:head>

<main class="flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center">
	<h1 class="text-2xl font-bold">{data.workout.name}</h1>
	<a
		href={resolve('/(app)')}
		class="flex min-h-14 items-center rounded px-6 font-medium text-accent focus-visible:outline-2 focus-visible:outline-accent"
	>
		Back to home
	</a>
</main>
