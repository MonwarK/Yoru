# 06 · Remove the extension and playback system

Status: done and verified.

## Goal

Remove the extension-based playback idea entirely, as the developer requested, and return the watch page to the design's layout-only player template.

## Decisions

- **No backup** (developer's choice). None of this work was committed, so it is permanently deleted.
- **Watch page:** the original `PlayerTemplate` ("The stage is set.") is back, restored from the last commit along with the original episode list, footer, icon set and `globals.css`.
- **Kept:** Vitest (`npm test`) and `src/features/authentication/profile-fields.test.ts` (auth helper tests), plus the `@types/node` ^24 bump that Vitest 5 needs.
- **Earlier reports kept as history:** `2026-12-01-extension-playback.md` and `2026-12-01-jellyfin-extension.md` describe work that no longer exists; this report supersedes them.

## Out of scope

Any replacement video source. Next options discussed: AniList "Where to watch" links to official services, official YouTube uploads, or saving progress once a legitimate source exists.

## Steps

### 1. Files

- **Deleted:**
  - `src/extensions/`, `src/features/extensions/`, `src/app/extensions/`
  - `public/extensions/`, `templates/`, `scripts/`, `e2e/`
  - `playwright.config.ts`, `.gitattributes`
  - `docs/architecture/extensions.md`, `docs/architecture/companion.md`
  - `src/features/playback/{control-menu,embed-player,source-panel,use-source-discovery,video-player,watch-player}.ts(x)`
- **Restored to last commit:** `src/app/watch/[id]/[episode]/page.tsx`, `src/features/playback/player-template.tsx`, `src/features/anime/episode-list.tsx`, `src/components/layout/site-footer.tsx`, `src/components/ui/icon.tsx`, `src/app/globals.css`, `.gitignore`
- **Modified:** `package.json` and `package-lock.json` (removed `shaka-player`, `zod`, `@playwright/test`, and the scripts `test:e2e` and `extensions:registry`), `README.md` (extensions section removed; tests section now lists only `npm test`)

## Verification

| Check | Result |
| --- | --- |
| `grep` for `@/extensions`, `zod`, `shaka`, removed modules in `src/` | No references |
| `npx tsc --noEmit` | Pass (after `next typegen` cleared the stale `/extensions` route type) |
| `npx eslint src` | Pass |
| `npx vitest run` | 5/5 passed |
| `npx next build` | Pass |
| `next start`: `/`, `/watch/154587/1`, `/extensions` | 200; 200 showing "The stage is set." with no extension UI; 404 |

## Known issues

None introduced. The watch page has no playback, as in the original design.

## Developer actions required

None. Anyone who installed extensions in their browser still has an unused `yoru:extensions:v1` entry in `localStorage`. It's harmless and can be cleared in the browser's dev tools.

## AGENTS.md updates

None. AGENTS.md §7 still describes an extension system as a future goal. Update it if that goal is dropped for good.
