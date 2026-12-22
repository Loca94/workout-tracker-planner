// The PWA plugin's own types live in a package pnpm doesn't expose; this is the part we use.
declare module 'virtual:pwa-info' {
	export const pwaInfo: { webManifest: { linkTag: string } } | undefined;
}
