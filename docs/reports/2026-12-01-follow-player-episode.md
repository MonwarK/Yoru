# Follow the player's own episode changes

Status: implemented (unit-tested and built; not yet checked in a browser)

## Goal

When a viewer uses the embedded player's own "Next episode" button, the watch page moves to that episode as well. The URL, title, episode list and "Mark as watched" all match what's playing.

## Decisions

- VidRift sends a `postMessage` on player events: `{ type: "vidrift:<event>", anilist: { id, episode }, … }`. The developer captured an example. The page uses `anilist.id` and `anilist.episode`, not the TMDB `season` and `episode`.
- Messages are accepted only from the embed URL's origin, and only from the active iframe or frames nested in it (up to two levels). The data is validated as positive integers before use.
- On a mismatch, the page calls `router.push('/watch/<id>/<episode>')`, so Back returns to the previous episode. It navigates only once per target, because players post several messages a second. Other AniList IDs are followed too, since a later season is a separate AniList entry.
- The selected server is kept across episodes (module state until a full reload), so following the player doesn't reset it to the first server.
- The `sandbox` flag in `src/config/embeds.ts` is now applied to the iframe. The developer had added the flag but nothing read it; a ref read during render, which failed lint, was standing in for it.

## Known limitations

- Navigating mounts a new iframe for the new episode, so the player reloads. Whether it resumes the position depends on VidRift.
- Only VidRift is supported. AnimeEmbed's messages haven't been captured. The temporary dev-only message logger in `embed-player.tsx` is still there for that and should be removed afterwards.
- If the player opens on a different episode than the URL (for example, from its own resume memory), the page follows the player.

## Steps

### 1. Follow the player

- Created `src/features/playback/embed-messages.ts` (`parseEmbedEpisode`) and `embed-messages.test.ts`.
- Modified `src/features/playback/embed-player.tsx` to add the message listener, navigation, server memory and sandbox flag.
- Modified `src/app/watch/[id]/[episode]/page.tsx` to pass `animeId` and `episode` to `EmbedPlayer`.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 29/29 passed (10 new)
- `npx next build`: passed
- Not run: a browser check. To do it, sign in, open `/watch/<id>/1` on VidRift, and use the player's Next button. The page should move to episode 2 and stay on VidRift.

## AGENTS.md updates

None
