# Continue watching on the anime page

Status: implemented (unit-tested and built; not yet checked in a browser)

## Goal

On `/anime/[id]`, a signed-in user who has watched some episodes sees **Continue Watching** (with "Episode N of M"), which links straight to their next episode, instead of always starting at episode 1.

## Decisions

- Progress comes from `library_entries.progress` via the existing `getProgress`, the same source as the watch page's "Mark as watched".
- Button states: no progress → "Watch Now" (ep 1); in progress → "Continue Watching" (ep progress+1); completed (progress ≥ known total) → "Watch Again" (ep 1); caught up with an airing show → "Rewatch Latest" (latest released episode).
- The decision logic is a pure function (`resumeTarget`) so it can be tested without Supabase.
- The button loads inside its own Suspense boundary, with "Watch Now" as the fallback, so the rest of the page stays partially prerendered (same pattern as `WatchedControl` on the watch page).
- If loading progress fails, the button falls back to "Watch Now" instead of showing an error.

## Out of scope

- Resuming from a saved position inside an episode (`episode_progress.position_seconds` isn't written by the embed player yet).
- A "continue watching" row on the home page.

## Steps

### 1. Resume logic and button

- Created `src/features/library/resume.ts` (`resumeTarget`) and `resume.test.ts`.
- Created `src/features/library/resume-button.tsx` (`ResumeButton` server component plus `ResumeButtonFallback`).
- Modified `src/features/anime/anime-hero.tsx` to replace the fixed "Watch Now" link with the button inside Suspense.

## Verification

- `npx tsc --noEmit`: passed
- `npx vitest run src/features/library`: 6/6 passed
- `npx eslint src/features/library src/features/anime`: passed
- `npm run build`: passed (`/anime/[id]` is still Partial Prerender)
- Not run: a manual browser check. To do it, sign in, mark episode 3 watched, open the anime page, and expect "Continue Watching · Episode 4".

## AGENTS.md updates

None
