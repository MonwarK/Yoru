# Watched marks in episode lists

Status: implemented (type-checked, linted, built, and smoke-tested signed out; the signed-in view hasn't been checked in a browser)

## Goal

A signed-in user sees which episodes they've watched in the episode list on `/anime/[id]` (Episodes tab) and in the sidebar on `/watch/[id]/[episode]`, along with an "N of M watched" line.

## Decisions

- "Watched" means `episode <= library_entries.progress`. Progress is stored as a single number (see `setEpisodeWatched`), so there's no per-episode lookup. It comes from the existing `getProgress`.
- Watched episodes get the same sage colours and check icon as the "Watched" button. The current episode keeps its crimson highlight and also shows the check when watched. Screen readers hear ", watched".
- `TrackedEpisodeList` (server) loads progress inside its own Suspense boundary. The plain list is the fallback, so both pages stay partially prerendered and the list appears immediately. If loading fails, or the user is signed out, there are no marks and no error.
- After "Mark as watched" saves, the button calls `router.refresh()` so the sidebar marks update without a reload. The anime data is cached, so the refresh doesn't call AniList again.

## Out of scope

- Marking non-sequential episodes (for example, watched 1–3 and 7). That would need a schema change.
- Marks on the watchlist or the home page cards.

## Steps

### 1. Watched marks

- Modified `src/features/anime/episode-list.tsx`: new `watchedThrough` prop, watched styling, "N of M watched" line, and the props type is now exported.
- Created `src/features/anime/tracked-episode-list.tsx`: a server wrapper that loads the user's progress.
- Modified `src/app/anime/[id]/page.tsx` and `src/app/watch/[id]/[episode]/page.tsx` to render `TrackedEpisodeList`.
- Modified `src/features/library/mark-watched-button.tsx` to call `router.refresh()` after a successful save.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 19/19 passed (no new tests; the logic is a single comparison in a component)
- `npx next build`: passed (`/anime/[id]` and `/watch/[id]/[episode]` are still Partial Prerender)
- `next start`, signed out: `/anime/154587` and `/watch/154587/1` both returned 200, the episode list rendered, and no watched marks appeared (as expected).
- Not run: a signed-in browser check. To do it, sign in, open `/watch/<id>/3`, and click "Mark as watched". Episodes 1–3 should turn sage with checks in the sidebar, and the anime page's Episodes tab should show the same with "3 of N watched".

## AGENTS.md updates

None
