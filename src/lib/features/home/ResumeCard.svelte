<script lang="ts">
	import { resolve } from '$app/paths';
	import { clearActiveSession, getActiveSession } from '#lib/storage/activeSessionRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';
	import Card from '#lib/ui/Card.svelte';

	const saved = new LiveQuery(() => getActiveSession(Date.now()));
</script>

{#if saved.current}
	{@const workout = saved.current.enriched.workout}
	<section aria-labelledby="unfinished-workout">
		<Card>
			<h2 id="unfinished-workout" class="text-lg font-semibold">Unfinished workout</h2>
			<p>{workout.name}</p>
			{#snippet actions()}
				<ButtonLink href={resolve('/workout/[id]', { id: workout.id })}>Resume</ButtonLink>
				<Button variant="secondary" onclick={clearActiveSession}>Discard</Button>
			{/snippet}
		</Card>
	</section>
{/if}
