# 04 · Extension-based video retrieval and playback

Status: implemented and tested (unit + end-to-end in real Chrome). The torrent companion is interface-only by design.

## Goal

On an episode page, Yoru asks every enabled extension for that episode's video sources, combines the results, and plays the chosen source in a built-in player with quality, subtitle and source selection. Users manage extensions on a new `/extensions` page. The site keeps working with no extensions installed.

## Decisions

- **Built into the existing watch page** (`/watch/[id]/[episode]`): the layout-only `PlayerTemplate` became the real player. Breadcrumbs, episode list and navigation are unchanged. No new watch route.
- **Shaka Player** (over Video.js): one library plays MP4 (native), HLS and DASH (Media Source Extensions). Loaded with a dynamic import, so only the watch page pays for it. Custom React controls match the design; Shaka's UI isn't used.
- **Subtitles** are WebVTT files that the player fetches and attaches as `<track>` blobs. The same code works for every format and doesn't need the video host to allow cross-origin requests.
- **Isolation:** each extension runs in a Web Worker inside a hidden `<iframe sandbox="allow-scripts">`:
  - The iframe has an opaque origin and no access to cookies, storage, the DOM or the Clerk/Supabase session.
  - Its CSP `connect-src` allows only the hosts the extension declares.
  - Communication runs over a private `MessageChannel`.
  - Every call has a 10 s timeout; on timeout the iframe is removed, which also kills the worker.
- **Validation:** every response goes through Zod schemas plus a URL policy (https only, no credentials, declared media hosts only, `self` limited to the extension's folder). Invalid items are rejected one by one and shown under "rejected for safety". `extensionId` is always set by the host.
- **Matching:** exact AniList ID first, then exact normalised title. There's no fuzzy matching, because playing the wrong show is worse than finding nothing.
- **Source order by arrival:** the first playable source to arrive auto-plays, and later extensions never displace it. A playback failure falls back to the next source and keeps the position.
- **Registry:** a local development registry (`public/extensions/registry.json`) with clearly labelled entries: one example and two test fixtures. Installing verifies the code's SHA-256 and requires an explicit consent tick after showing the permissions. There's no marketplace. A script (`npm run extensions:registry`) regenerates the hashes, and `.gitattributes` keeps the bytes stable.
- **Storage:** installed extensions (including code) live in this browser's `localStorage` and are re-validated on read. Playback works signed out. Supabase sync isn't done yet.
- **Torrent:** the companion-app client, protocol (v1) and UI states exist. Torrent sources show "needs companion app". Nothing pretends to play them, and detection runs only on demand.
- **Test media:** the open-source film *Big Buck Bunny* (CC BY 3.0) from public test-media hosts, plus sample subtitles written for this project. No unauthorised sources.
- **Dependencies:**
  - Added `shaka-player`, `zod`, and dev dependencies `vitest` and `@playwright/test` (all listed in the AGENTS.md stack).
  - Raised dev dependency `@types/node` from `^20` to `^24` (Vitest 5 needs 22 or later; the local runtime is Node 24).
  - Playwright uses the installed Google Chrome (`channel: "chrome"`), because bundled Chromium lacks H.264. No browser download.

## Out of scope

- A real companion app; installing from arbitrary URLs or a public registry; per-extension configuration UI (the contract has no `configSchema` yet).
- Saving playback progress to Supabase (`episode_progress` exists but isn't wired up); autoplay countdown; audio-track selection; subtitles embedded in HLS/DASH manifests.
- Calling `getAnimeInfo` in the watch flow (it's in the contract and implemented by the sample).

## Steps

### 1. Files

- **Created:**
  - Extension system: `src/extensions/types/contract.ts`, `src/extensions/core/{url-policy,validate,matching,manager}.ts`, `src/extensions/runtime/{bootstrap,sandbox}.ts`, `src/extensions/registry/{registry-client,use-installed-extensions}.ts`, `src/extensions/companion/companion-client.ts`
  - Player: `src/features/playback/{video-player,control-menu,source-panel,watch-player,use-source-discovery}.ts(x)`
  - Extensions page: `src/features/extensions/{extensions-view,install-dialog,permission-list}.tsx`, `src/app/extensions/page.tsx`
  - Sample extensions and registry: `public/extensions/{registry.json, yoru-sample/…, faulty-invalid/…, faulty-silent/…}`
  - Scripts and config: `scripts/build-extension-registry.mjs`, `.gitattributes`, `vitest.config.mts`, `playwright.config.ts`
  - Tests: `src/extensions/core/{url-policy,validate,matching}.test.ts`, `src/extensions/registry/registry.test.ts`, `src/features/authentication/profile-fields.test.ts`, `e2e/playback.spec.ts`
  - Docs: `docs/architecture/extensions.md`, `docs/architecture/companion.md`, this report
- **Modified:**
  - `src/app/watch/[id]/[episode]/page.tsx` (player integration, keyed per episode, new attribution line)
  - `src/features/playback/player-template.tsx` (now `PlayerStage`, the design frame for no-video states)
  - `src/components/ui/icon.tsx` (pause, mute, expand, shrink, captions, settings, skip, puzzle, alert)
  - `src/app/globals.css` (slider thumbs, `::cue` styling)
  - `src/components/layout/site-footer.tsx` (Extensions link, wording)
  - `src/features/anime/episode-list.tsx` (wording)
  - `package.json` (dependencies; scripts `test`, `test:e2e`, `extensions:registry`), `package-lock.json`, `.gitignore`, `README.md`
- **Deleted:** none.

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint src e2e` | Pass. The first run flagged 8 React Compiler issues, which were fixed by deriving state instead of setting it in effects. That also fixed a real bug: auto-selection could switch sources mid-playback when a higher-listed extension answered later |
| `npx next build` | Pass. `/extensions` is static; the watch page is partially prerendered |
| `npx vitest run` | **31/31 passed**: URL policy (schemes, wildcards, credentials, `self` traversal, localhost), source/subtitle/torrent validation and caps, matching, version comparison, registry checksums against the real files, auth redirect helper |
| `npx playwright test` (production build, Chrome headless) | **7/7 passed** after one fix (see below) |
| E2E: no extensions | Home loads; watch page shows "Bring your own sources." with a link; episode navigation present; `/extensions` shows the empty state and registry |
| E2E: install sample → MP4 → quality → subtitles → HLS → DASH → controls | Installed through the consent dialog; MP4 auto-played (`currentSrc` on test-videos.co.uk); 720p → 360p switch kept playing; English subtitles showing with 4 cues; HLS played with Auto + several renditions; subtitles carried over; DASH played; Pause paused; speed set to 1.5× |
| E2E: disable / re-enable | "All your extensions are turned off" and no `<video>`; re-enabling brings sources back |
| E2E: faulty extensions alongside the sample | Sample worked. `faulty-invalid`: 6 items rejected (javascript:, http, undeclared host, credentials, bad type, missing id), its undeclared `fetch` was blocked (no SECURITY error). `faulty-silent`: "Timed out" after about 10 s while a 20-tick main-thread timer ran on schedule. Every sandbox iframe had `sandbox="allow-scripts"` only |
| E2E: source fallback | Choosing the broken link showed "failed … Switched to …", marked it failed, and the next source played |
| E2E: every source fails | **First run failed:** the player unmounted and its error panel disappeared. Fixed by keeping the failed source selected; now shows "Playback failed" with "Try again" |
| E2E: remove extension, companion check | Removed after confirmation; companion reported "Not detected on this computer." |
| **Not tested** | Torrent playback (no companion exists); Safari/Firefox; mobile layouts; fullscreen and keyboard shortcuts (implemented but not automated); a real third-party extension with network permissions |

E2E tests depend on external test-media hosts (test-videos.co.uk, test-streams.mux.dev, dash.akamaized.net) and AniList being reachable.

## Known issues

- **Isolation limits** (also documented): a worker can burn CPU and memory until the 10 s timeout, and memory exhaustion can crash the tab. An extension can return misleading names or the wrong video on hosts it's allowed. Install integrity is only as trustworthy as the registry, which is currently Yoru's own static file.
- Installed extensions aren't synced across devices or accounts.
- The sample extension answers for every title, so it will "find" Big Buck Bunny for any episode. That's intended for testing and labelled.
- If autoplay is blocked by the browser, the large Play button appears (expected).

## Developer actions required

1. **Try it** (pending): `npm run dev`, then open `/extensions` and install **Yoru Sample Sources**, open any anime's episode, and test the controls (keyboard shortcuts: Space/K, ←/→, J/L, ↑/↓, M, F, C).
2. **Run the tests yourself** (optional): `npm test`; `npm run build && npm run test:e2e` (needs Google Chrome installed and internet access).
3. **Before shipping third-party extensions** (pending decision): decide on a real registry, signing and review process. Today only the bundled local registry is supported.

## AGENTS.md updates

- §7: the extension contract is `src/extensions/types/contract.ts` (API v1) together with `docs/architecture/extensions.md`; change them together. Extension code only runs through `ExtensionSandbox`; never evaluate it in the app. Media URLs must pass `checkMediaUrl`.
- §11: Vitest (`npm test`) and Playwright (`npm run test:e2e`, Chrome channel) are now set up.
- After editing anything in `public/extensions/`, run `npm run extensions:registry`.

## Recommended next step

Save playback progress for signed-in users to `episode_progress` (resume and "continue watching"), then sync installed extensions and their enabled state to Supabase.
