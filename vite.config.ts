import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

function forceRunesOutsideDependencies({ filename }: { filename: string }): true | undefined {
	const isDependency = filename.split(/[/\\]/).includes('node_modules');
	return isDependency ? undefined : true;
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				runes: forceRunesOutsideDependencies
			},
			adapter: adapter()
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.ts'],
		environment: 'node',
		expect: { requireAssertions: true }
	}
});
