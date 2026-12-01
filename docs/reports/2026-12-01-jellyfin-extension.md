# 05 · Jellyfin extension

Status: implemented and tested end to end against a mock Jellyfin server. **Not yet tried against a real Jellyfin install.**

## Goal

Users can watch anime from their own Jellyfin server inside Yoru: connect once on `/extensions`, then any episode page finds the matching series on their server and plays it, with the server's subtitles.

## Decisions

- **Declined the requested "anitorrent" index** first. Its extensions search Nyaa, SubsPlease and similar trackers for unlicensed releases. Jellyfin (the user's own library) was the agreed legitimate alternative. Plex is a follow-up.
- **New, backwards-compatible contract features (API v1):** `config` settings in the manifest, a `connect` capability, and `config:<key>` permissions. The existing extensions are unchanged.
- **`config:<key>` grants one exact origin** (scheme, host, port), the server the user typed, for both network (sandbox CSP) and media (URL policy). Nothing broader. http is allowed for home servers, and the UI warns that an https site can't reach an http server.
- **Passwords are never stored:**
  - `connect()` runs once in a throwaway sandbox that can reach only the entered server.
  - Only its result (access token, user ID and name, server name, device ID) is kept, plus the non-password settings.
  - A test asserts the password isn't in storage.
- **"Needs setup" state:** an installed but unconnected extension appears on the watch page with a link to set it up, and isn't called.
- **Sandbox restarts when settings change;** Disconnect clears the stored token.
- **Jellyfin endpoints:**
  - `AuthenticateByName` to sign in, and `/System/Info/Public` for the server name.
  - `/Items` to search (series and movies, matching on the AniList provider ID or an exact title), and `/Shows/{id}/Episodes` for the episode list (specials skipped).
  - `/Items?ids=` with `MediaSources` for an episode's files.
  - Playback: transcoded `master.m3u8` (H.264/AAC) as the main source, the original file for MP4/MOV, and text subtitles as WebVTT.
- **Registry:** a new `integration` channel, shown as "Connect your own service". Updating an extension keeps its settings.

## Out of scope

- Plex and Emby, Jellyfin Quick Connect, server-side token storage or sync to Supabase, reporting playback progress back to Jellyfin, and per-season mapping for multi-season series.

## Steps

### 1. Files

- **Created:**
  - `src/extensions/core/settings.ts` and `settings.test.ts`
  - `src/features/extensions/extension-settings.tsx`
  - `public/extensions/jellyfin/{manifest.json,index.js}`
  - `e2e/fixtures/mock-jellyfin.mjs`, `e2e/helpers.ts`, `e2e/jellyfin.spec.ts`
  - this report
- **Modified:**
  - `src/extensions/types/contract.ts` (config, connect, `config:` patterns, `settings` on installed extensions)
  - `src/extensions/core/{url-policy,validate,manager}.ts` (exact-origin media rule, "setup" state, settings-aware restarts, `connectExtension`)
  - `src/extensions/runtime/{bootstrap,sandbox}.ts` (CSP from settings, settings in `yoru.context`)
  - `src/extensions/registry/{registry-client,use-installed-extensions}.ts` (`integration` channel, `updateSettings`)
  - `src/features/extensions/{extensions-view,permission-list}.tsx`, `src/features/playback/source-panel.tsx`
  - `public/extensions/registry.json` (regenerated), `scripts/build-extension-registry.mjs`
  - `e2e/playback.spec.ts` (shared helpers), `playwright.config.ts` (mock server), `docs/architecture/extensions.md`
- **Deleted:** none. **No new dependencies.**

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit`, `npx eslint src e2e` | Pass |
| `npx next build` | Pass |
| `npx vitest run` | **40/40 passed** (8 new: server URL normalisation, `config:` origins → CSP and media rule, manifest refusing `config:` on a non-URL setting, the setup check, `connect()` result validation) |
| `npx playwright test` | **9/9 passed** (7 existing + 2 Jellyfin) |
| E2E Jellyfin: consent → setup → sign-in → play | Consent lists "the server you enter (Server address)"; the watch page shows "Needs setup"; a wrong password showed "Jellyfin rejected the sign-in"; the right one showed "Connected to Mock Jellyfin as demo"; storage holds the token and no password; sources were "HLS Jellyfin Auto · 1 subtitle" (the PGS track was skipped) and "MP4 Jellyfin original file 720p"; HLS played through Media Source Extensions; English subtitles showed cues; the original file played; episode 2 found (specials ignored); episode 3 "isn’t available" |
| E2E Jellyfin: missing title, disconnect | A title not on the server → "Not available"; Disconnect removed the token; the watch page is back to "Needs setup" |
| First run | Both Jellyfin tests failed: `crypto.randomUUID` is unavailable in the sandbox's non-secure context (fixed with `getRandomValues`), plus an ambiguous test selector |
| **Not tested** | A real Jellyfin server (CORS behaviour, transcoding, auth header quirks across versions), https/mixed-content behaviour, multi-season libraries |

## Known issues

- **Real server untested.** The mock follows Jellyfin's documented API, but real servers (versions, reverse proxies, CORS settings) may behave differently.
- Multi-season series: only season 1 lines up with AniList's per-season entries.
- The access token is stored in `localStorage` (readable by scripts running on Yoru, or by anyone using that browser profile).
- On a deployed https Yoru, http-only Jellyfin servers are blocked by the browser.

## Developer actions required

1. **Try it with your Jellyfin server** (pending). Run `npm run dev`, install **Jellyfin** on `/extensions`, enter your server address, username and password, then open an anime you have on the server. Install the Jellyfin AniList plugin for reliable matching. If it fails, the watch page's source panel shows the extension's message. Please send that, or the browser console error, so I can adjust the extension.
2. **Tell me if you want Plex** (pending decision): it's the planned next extension and uses the same settings and connect system.

## AGENTS.md updates

- §7: extensions for user-owned services use `config` + `connect` + `config:<key>` permissions. Never store `password` fields; `config:<key>` must stay limited to one exact origin.

## Recommended next step

Test against a real Jellyfin server and fix whatever differs from the mock, then add the Plex extension on the same settings system.
