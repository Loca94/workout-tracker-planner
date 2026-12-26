<script lang="ts">
	import { resolve } from '$app/paths';
	import { clearActiveSession, getActiveSession } from '#lib/storage/activeSessionRepo.ts';
	import { LiveQuery } from '#lib/storage/liveQuery.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import ButtonLink from '#lib/ui/ButtonLink.svelte';

	const saved = new LiveQuery(() => getActiveSession(Date.now()));
</script>

{#if saved.current}
	{@const workout = saved.current.enriched.workout}
	<section
		aria-labelledby="unfinished-workout"
		class="flex flex-wrap items-center justify-between gap-4 rounded-box bg-warning p-5 text-warning-content"
	>
		<div>
			<h2 id="unfinished-workout" class="font-medium">Unfinished workout</h2>
			<p class="text-xl font-bold">{workout.name}</p>
		</div>
		<div class="flex gap-2 max-sm:w-full">
			<ButtonLink
				class="border-transparent bg-base-100 text-base-content max-sm:flex-1"
				href={resolve('/workout/[id]', { id: workout.id })}
			>
				Resume
			</ButtonLink>
			<Button variant="ghost" onclick={clearActiveSession}>Discard</Button>
		</div>
	</section>
{/if}
