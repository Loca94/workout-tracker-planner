<script lang="ts">
	import ResumeCard from '#lib/features/home/ResumeCard.svelte';
	import SuggestedWorkouts from '#lib/features/home/SuggestedWorkouts.svelte';
	import TrainingOverview from '#lib/features/home/TrainingOverview.svelte';
	import PageLayout from '#lib/ui/PageLayout.svelte';
</script>

<svelte:head>
	<title>Home</title>
</svelte:head>

<PageLayout>
	<ResumeCard />
	<TrainingOverview />
	<SuggestedWorkouts />
</PageLayout>
