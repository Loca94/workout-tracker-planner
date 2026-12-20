<script lang="ts">
	import QuickStart from '#lib/features/home/QuickStart.svelte';
	import ResumeCard from '#lib/features/home/ResumeCard.svelte';
	import TrainingOverview from '#lib/features/home/TrainingOverview.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
</script>

<svelte:head>
	<title>Home</title>
</svelte:head>

<PageLayout>
	<ResumeCard />
	<TrainingOverview />
	<QuickStart />
</PageLayout>
