<script lang="ts">
	import ExerciseDetail from '#lib/features/library/ExerciseDetail.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}
	<ExerciseDetail id={params.id} />
{/key}
