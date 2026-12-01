# Sandboxed embeds with automatic fallback

Status: reverted. The developer tested it and it didn't work in practice, so `embed-player.tsx` was restored to commit `77cb829`. Kept as a record of what was tried.

## Goal

Embedded players on `/watch/[id]/[episode]` load sandboxed, which blocks pop-up ads, tab redirects and alert spam. If a server's player seems not to work while sandboxed, it reloads that server without the sandbox so playback still works.

## Decisions

- The sandbox is `allow-scripts allow-same-origin allow-forms allow-presentation`. It leaves out `allow-popups`, `allow-top-navigation*` and `allow-modals`. `allow-same-origin` is safe because every embed is on another origin.
- **Detection heuristic (developer's request):** a cross-origin frame can't be inspected, so "working" means any `postMessage` reached the page from the frame or from frames nested up to two levels inside it. With no message within 8 seconds of the frame loading, the player is treated as broken and reloaded unsandboxed.
- An unsandboxed server stays that way for the browser session. This is module state, so it survives moving between episodes; a full page reload tests it again.
- A status line under the server buttons says "Player not loading? Try another server." When a server is unsandboxed, it says pop-up blocking is off for that server.

## Known limitations

- **False "broken":** a player that works but never sends `postMessage` gets unsandboxed after 8 seconds, so its pop-ups come back.
- **False "working":** a block page that sends any message keeps the sandbox, and the player stays broken. The user can switch servers.
- **Slow players:** a slow player whose first message arrives after 8 seconds is unsandboxed.
- **Ads inside the player** (overlays, pre-rolls, click-jacking layers) are part of the embed's own page and can't be blocked.
- How each of the five configured servers behaves hasn't been observed.

## Steps

### 1. Sandbox and fallback

- Modified `src/features/playback/embed-player.tsx` to add the sandbox, the message listener, the silence timer, the session-wide set of unsandboxed servers, and the status line.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 19/19 passed (no new tests; the behaviour depends on real cross-origin frames)
- `npx next build`: passed
- Not run: a signed-in browser check. To do it, open a watch page with DevTools open and try each server. If a server still plays with no pop-ups, it stayed sandboxed. If a server shows the "Pop-up blocking is off" line after about 8 seconds, it fell back. Note which servers do which, so the timeout or server list can be tuned.

## AGENTS.md updates

None
