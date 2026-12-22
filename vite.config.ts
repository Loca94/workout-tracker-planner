import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-vercel';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vitest/config';

function forceRunesOutsideDependencies({ filename }: { filename: string }): true | undefined {
	const isDependency = filename.split(/[/\\]/).includes('node_modules');
	return isDependency ? undefined : true;
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					runes: forceRunesOutsideDependencies
				},
				adapter: adapter()
			},
			{
				// The offline app shell turns these on: until then the worker is built but never registered,
				// and there is no prerendered page for its default glob to find.
				injectRegister: false,
				// SvelteKit's relative paths would make the manifest link break on nested pages.
				base: '/',
				generateSW: { globStrict: false },
				manifest: {
					name: 'Workout Planner',
					short_name: 'Workouts',
					description: 'Interval timer and workout planner for home training.',
					display: 'standalone',
					orientation: 'any',
					start_url: '/',
					// pastel's base-100, the default theme. The status bar follows the picked theme at runtime.
					background_color: '#ffffff',
					theme_color: '#ffffff',
					icons: [
						{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
						{ src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
						{
							src: '/maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				}
			}
		)
	],
	test: {
		include: ['src/**/*.{test,spec}.ts'],
		environment: 'node',
		expect: { requireAssertions: true }
	}
});
