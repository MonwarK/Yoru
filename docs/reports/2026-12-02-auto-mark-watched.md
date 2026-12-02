# Mark episodes and films watched near the end

Status: implemented (unit-tested and built; not yet checked in a browser)

## Goal

When a signed-in user watches most of an episode or a film, the app marks it watched without them pressing "Mark as watched". For a film, or a series' last episode, that means completed.

## Decisions

- **Rule:** an episode or film counts as watched when the player reports it ended, or when its position reaches 85% of its length (`WATCHED_FRACTION`). End credits (and, for TV, the ending song and next-episode preview) usually take the last 5–10%, and the extra margin covers a copy that runs a little shorter than AniList's runtime.
- **Length:** the player's own `duration` when its messages include one, otherwise AniList's `duration` (minutes per episode, or the film's runtime). The VidRift message captured so far has `currentTime` but no `duration`.
- **Episodes and films:** it applies to every title (first built for films only, then widened at the developer's request). Progress stays sequential, so auto-marking episode N marks 1–N, as `setEpisodeWatched` already did.
- **Saving:** it uses the existing `setEpisodeWatched(animeId, episode, true)`. That sets `completed` when progress reaches a known episode count (1 for films). It fires once per page view and tries again on the next message if the save fails.
- **Display:** after saving, `router.refresh()` updates the page. `MarkWatchedButton` is now keyed by progress too, so it shows "Watched" after any refresh that changes progress.
- **Seeking:** skipping to the end counts as watched. The player's messages can't tell real watching from seeking reliably (only position is sent, at unknown intervals), so this was left out on purpose.

## Known limitations

- If the player never sends position messages during playback (for example, only on pause), the mark happens at the first pause after 85%, or on an `ended` event if VidRift sends one.
- AnimeEmbed sends nothing we understand yet, so it doesn't auto-mark.
- If AniList has no runtime and the player sends no duration, only an `ended` event can trigger it.

## Steps

### 1. Auto-mark episodes and films

- Modified `src/features/playback/embed-messages.ts`: `parseEmbedEpisode` became `parseEmbedPlayback` (adds event, position and duration), and `hasWatchedMost` and `WATCHED_FRACTION` are new. Tests updated in `embed-messages.test.ts`.
- Modified `src/features/playback/embed-player.tsx` to add the `runtimeMinutes` prop and the one-time save.
- Modified `src/app/watch/[id]/[episode]/page.tsx` to pass the runtime to the player, and key `MarkWatchedButton` by progress.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 35/35 passed (6 new for the rule, parser tests updated)
- `npx next build`: passed
- Not run: a browser check. To do it, sign in, open an episode (or a film) on VidRift, and seek to about 90%, then pause or let it play. "Mark as watched" should switch to "Watched", and the sidebar episode should show a check.

## AGENTS.md updates

None
