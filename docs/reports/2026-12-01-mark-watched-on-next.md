# Mark watched on "Next episode"

Status: implemented (type-checked, linted, built; not yet checked in a browser)

## Goal

Moving to the next episode marks the current one watched, whether the viewer uses the watch page's "Next episode →" button or the embedded player's own Next button (including the player auto-advancing at the end).

## Decisions

- One hook, `useAdvanceEpisode`, does "save, then navigate" for both paths, using the existing `setEpisodeWatched` server action. The save finishes before navigating, so the next page's episode list and "Mark as watched" button already show it.
- It only saves for signed-in users (Clerk `useAuth`). Signed-out visitors navigate straight away. A failed save is logged to the console and doesn't block moving on.
- Only a move from episode N to N+1 of the same title counts as "next". Jumps from the player (other episodes or titles) navigate without marking.
- Progress stays sequential: marking episode N marks 1–N, as `setEpisodeWatched` already did.
- Page button: clicks with a modifier key (new tab, etc.) act as a normal link and don't mark. While saving, it shows "Saving…" and ignores repeat clicks.

## Known limitations

- Clicking Next has a short delay while the save completes (one server action round trip).
- The episode list's "Next" behaviour is unchanged. Clicking an episode number in the list doesn't mark anything.

## Steps

### 1. Mark on next

- Created `src/features/library/use-advance-episode.ts` and `src/features/library/next-episode-link.tsx`.
- Modified `src/app/watch/[id]/[episode]/page.tsx` so "Next episode →" uses `NextEpisodeLink`.
- Modified `src/features/playback/embed-player.tsx` so the player's N → N+1 move goes through `useAdvanceEpisode`.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 29/29 passed (no new tests; the logic is UI wiring around an existing server action)
- `npx next build`: passed
- Not run: a browser check. To do it, sign in, open `/watch/<id>/1` and click "Next episode →". Episode 1 should show as watched in the sidebar on episode 2. Then use the VidRift player's Next button on episode 2, and episode 2 should show as watched on episode 3.

## AGENTS.md updates

None
