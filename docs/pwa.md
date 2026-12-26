# Installable and offline

Once you've opened it, the app works without a connection, and it can be installed to the home screen or the dock, where it opens in its own window. Everything is built with [`@vite-pwa/sveltekit`](https://github.com/vite-pwa/sveltekit), which generates the web app manifest and a [Workbox](https://developer.chrome.com/docs/workbox) service worker from `vite.config.ts`.

## One shell for every page

All the data lives in IndexedDB (see [Local-first data](local-first.md)), so a server has nothing to put in a page. The whole app is client-rendered: the root `src/routes/+layout.ts` sets `ssr = false`.

That makes every page the same empty HTML shell, which then draws itself from the device's data. `/` is prerendered at build time, and the service worker answers **every navigation** with that one cached file. The client router then opens the route in the address bar: `/workouts`, `/workout/sample-emom` or a builder page all work offline, even if you have never opened them before.

Two settings keep this working:

- `paths.relative: false` in the SvelteKit config. The shared shell would otherwise link its scripts as `./_app/...`, which on `/workout/x` resolves to `/workout/_app/...` and fails.
- The `/dev` pages are the one exception: they stay server-rendered (`ssr = true` in their layout), so a production build still answers them with a real 404.

## What is cached

On install, the service worker precaches the shell, the built JavaScript and CSS, the font, the icons and the manifest: about 125 files, around 780 KB. Each deploy produces a new list with new file hashes; when the new worker takes over, Workbox swaps in the changed files and removes the stale ones.

Nothing is fetched from anywhere else: the alert beeps are synthesised with Web Audio, the font (Archivo, `static/fonts/`) is part of the app, and there are no remote images. The offline e2e (`e2e/offline.test.ts`) loads the app once, goes offline, then opens a page and starts a workout.

## Updates never interrupt a workout

A new deploy installs a new service worker, which waits instead of taking over (`registerType: 'prompt'`). `src/lib/features/appUpdate/appUpdate.svelte.ts` registers the worker and notices the waiting one:

- **"New version available"** shows with **Reload** and **Later**, on the app pages only. The workout page never renders it, so an update found mid-workout appears on the next app page.
- **Reload** activates the new worker and reloads. **Later** hides the toast until the next launch; the new version also takes over by itself once every tab of the app is closed.
- **Checking again.** The browser checks for a new worker on a full page load, which an installed app resumed from the background doesn't do. So the app also checks when it becomes visible again, at most once an hour. There is no timer running in the background.

## Installing

Settings → App always says where you stand:

| On                                       | It shows                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| The installed app                        | "Installed on this device."                                            |
| Chrome or Edge, when they offer it       | An **Install app** button                                              |
| iPhone and iPad, any browser             | "Tap Share, then Add to Home Screen"                                   |
| Anything else (Firefox, Safari on a Mac) | "Use your browser's menu" (File, then Add to Dock, in Safari on a Mac) |

Chromium's install offer (`beforeinstallprompt`) can arrive before you open Settings, so `features/appInstall/appInstall.svelte.ts` keeps it from startup. Keeping it means the browser doesn't show its own install banner; the install icon in the address bar stays.

An iPad asks for desktop sites by default and says it's a Mac, so a Mac user agent on a touch screen counts as an iPad (`features/appleMobile.ts`).

The icons are placeholders, generated once from `static/icon.svg` with [`@vite-pwa/assets-generator`](https://github.com/vite-pwa/assets-generator) and committed. The manifest's colour is the default theme's; a `theme-color` tag in `app.html` follows the theme you pick, so the status bar matches.

## iOS

Home-screen apps on iOS behave differently from the browser tab in a few ways the app works around:

- **The silent switch mutes the beeps.** The app sets Safari's audio session to `ambient`, so beeps mix with music or a podcast you're playing instead of pausing it. The cost is that the silent switch silences them, so on iPhone and iPad the Timer shows "No beeps? Check the silent switch." while sound is on. The screen still flashes on each new exercise; iPhones can't vibrate from the web.
- **Audio after the background.** iOS suspends Web Audio when the app goes to the background and leaves it suspended. The workout session resumes it when the page becomes visible again. The timer itself never stopped: it is worked out from timestamps (see [Timer engine](timer-engine.md)).
- **The notch and the home indicator.** The page extends under them (`viewport-fit=cover`), and the bottom tabs, the page edges, the update toast and the workout page are padded by `env(safe-area-inset-*)`.
- **Keeping the screen on** uses the Screen Wake Lock API. When the browser has none, or refuses, the Timer asks you to keep the screen on yourself.

## Lighthouse in CI

The `lighthouse` job in `.github/workflows/ci.yml` runs [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) on the production build of Home, Workouts and a workout page, three runs each, and judges the median run. The budgets live in `lighthouserc.json`: below 0.9 performance or 0.95 best practices the build fails; accessibility and SEO only warn.

To run it locally against Playwright's Chromium:

```sh
pnpm build
CHROME_PATH="$(node -e "console.log(require('@playwright/test').chromium.executablePath())")" \
  pnpm dlx @lhci/cli@0.17.0 autorun --upload.target=filesystem
```
