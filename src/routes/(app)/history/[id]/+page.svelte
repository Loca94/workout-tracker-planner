<script lang="ts">
	import SessionDetail from '#lib/features/history/SessionDetail.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>Session</title>
</svelte:head>

{#key params.id}
	<SessionDetail id={params.id} />
{/key}
