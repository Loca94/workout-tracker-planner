<script lang="ts">
	import WorkoutEditor from '#lib/features/builder/WorkoutEditor.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}
	<WorkoutEditor id={params.id} />
{/key}
