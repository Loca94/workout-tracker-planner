<script lang="ts">
	import ExerciseEditor from '#lib/features/library/ExerciseEditor.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

{#key params.id}
	<ExerciseEditor id={params.id} />
{/key}
