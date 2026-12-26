<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MissingPage from '#lib/ui/MissingPage.svelte';
</script>

<svelte:head>
	<title>{page.error?.message}</title>
</svelte:head>

<MissingPage title={page.error?.message ?? ''} href={resolve('/(app)')} linkLabel="Back to home" />
