<script lang="ts">
	import SettingsForm from '#lib/features/settings/SettingsForm.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Settings</title>
</svelte:head>

<PageLayout title="Settings" width="narrow">
	<SettingsForm initial={data.settings} />
</PageLayout>
