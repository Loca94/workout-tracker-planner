<script lang="ts">
	import ResumeCard from '#lib/features/home/ResumeCard.svelte';
	import SuggestedWorkouts from '#lib/features/home/SuggestedWorkouts.svelte';
	import TrainingOverview from '#lib/features/home/TrainingOverview.svelte';
	import { dayMonthLabel, weekdayLabel } from '#lib/format/dateLabel.ts';
	import PageLayout from '#lib/ui/PageLayout.svelte';
	import PosterTitle from '#lib/ui/PosterTitle.svelte';

	const today = new Date();
</script>

<svelte:head>
	<title>Home</title>
</svelte:head>

<PageLayout>
	<div>
		<PosterTitle text={weekdayLabel(today)} />
		<p class="mt-1 text-lg text-base-content/70">{dayMonthLabel(today)}</p>
	</div>
	<ResumeCard />
	<SuggestedWorkouts />
	<TrainingOverview />
</PageLayout>
