<script lang="ts">
	import Timer from '#lib/features/workout/Timer.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.enriched.workout.name}</title>
</svelte:head>

{#key data.enriched.workout.id}
	<Timer enriched={data.enriched} timeline={data.timeline} />
{/key}
