# 01 · Integrate Figma design into the Next.js app

Status: implemented (browser interactions not yet verified)

## Goal

Replace the create-next-app starter with the Yoru design (Figma export, single `App.tsx` prototype), restructured into App Router routes, server-side AniList data, and feature modules.

## Decisions

- **Routing:** the prototype's hash router (`#anime/1`, `#friends`) became real routes: `/`, `/series`, `/movies`, `/search?q=`, `/watchlist`, `/friends`, `/profile/[id]`, `/account`, `/design`, `/anime/[id]`, `/watch/[id]/[episode]`. `/watch/[id]` redirects to episode 1 via `next.config.ts`.
- **Filters in the URL:** genre pills are links (`?genre=Action`), so filtered views can be shared and the browser back button works.
- **Data:** AniList is called server-side only, from `src/lib/anilist/` (client → service → mappers). Results are cached with `"use cache"` + `cacheLife("hours")` and tagged for later `revalidateTag`. Failed calls are not cached.
- **Fallback:** if AniList fails, catalog pages show the design's six preview titles with a "Preview data" notice and a Retry button, as the prototype did. Detail and watch pages show `error.tsx` with Retry; unknown IDs show `not-found.tsx`.
- **Cache Components:** every read of request data (`params`, `searchParams`) sits inside `<Suspense>`, so routes are partially prerendered (static shell plus streamed data).
- **Browser-only state:** watchlist, demo profile and mock social data use `useLocalStore`, which is built on `useSyncExternalStore` so server and client markup always match. Views that only make sense in the browser (watchlist, account, friends, profile) use React 19.3 `use(browser())` inside Suspense instead of flashing an empty state.
- **Watchlist storage:** the watchlist stores a snapshot of each title, so `/watchlist` makes no AniList request. Trade-off: scores can go stale until the title is saved again.
- **Design tokens:** colours from the design library are Tailwind v4 `@theme` tokens (`bg-canvas`, `text-crimson-soft`, …). One `focus-ring` utility replaces the repeated ring classes.
- **Fonts and images:** DM Sans comes from `next/font/google`. All artwork uses `next/image`, with remote patterns limited to the AniList and MyAnimeList CDNs. The design's illustrated fallbacks are kept via `FallbackImage`.
- **Icons:** kept the design's own 10-icon set (`components/ui/icon.tsx`) instead of adding Lucide (AGENTS.md stack). This matches the design and adds no dependency.
- **No new dependencies.** Zod (listed in the AGENTS.md stack) was not added. AniList responses get lightweight structural checks in `client.ts` and `service.ts`.
- **Storage keys renamed** to the `yoru:*` namespace (e.g. `yoru:watchlist`) because the stored shape changed. Data saved by the old prototype is not migrated.

## Out of scope

- Real authentication (Supabase), real social features, real playback. The sign-in dialog, friends and profile pages are still clearly labelled local demos.
- Zod schemas for AniList responses, Vitest and Playwright setup (not installed in the repo).
- Pagination or infinite scroll (the catalog shows the first 24 trending results, as the prototype did).

## Steps

### 1. Structure

Moved `app/` to `src/app/` and pointed the `@/*` alias at `src/`. Feature-oriented layout:

```text
src/
├── app/                    routes only (pages, error, not-found, layout)
├── components/
│   ├── anime/              AnimeCard, AnimeGrid, Poster
│   ├── layout/             SiteHeader, SiteFooter, Wordmark
│   └── ui/                 Icon, FallbackImage, LocalTime, RetryButton, button styles
├── config/site.ts          nav items, genres
├── features/
│   ├── anime/              detail page parts, episode list, tabs, error UI
│   ├── authentication/     demo profile store, sign-in dialog, account view
│   ├── catalog/            hero, catalog section, genre filter, CTA
│   ├── design-system/      /design showcase
│   ├── library/            watchlist store, toggles, watchlist view
│   ├── playback/           player template
│   └── social/             mock data, viewing-history logic, friends, profile
├── hooks/use-is-client.ts
└── lib/
    ├── anilist/            client, service (cached), mappers, types, preview catalog
    ├── storage/            useLocalStore
    └── utils/format.ts
```

### 2. Files

- **Created:** everything under `src/` except the moved files below; `docs/reports/2026-12-01-integrate-figma-design.md`.
- **Moved:** `app/favicon.ico`, `app/globals.css` (rewritten as design tokens), `app/layout.tsx` (rewritten).
- **Deleted:** `app/page.tsx` (starter page).
- **Modified:** `tsconfig.json` (alias), `next.config.ts` (image remote patterns, `/watch/:id` redirect).

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint src` | Pass, 0 problems |
| `npx next build` | Pass. All catalog and detail routes partially prerendered (◐); `/design`, `/friends`, `/account` static |
| `next start` + curl on all 17 routes | All 200, except `/nope` (404) and `/watch/abc` (404, as intended) |
| Live AniList data | `/search?q=frieren` → 6 results; `/?genre=Action` → 24 results with the Action pill marked `aria-current`; `/anime/154587` renders title, score, tags, characters |
| `/watch/154587` | 307 → `/watch/154587/1` |
| Unknown title or profile (`/anime/999999999`, `/anime/abc`, `/profile/nobody`) | Not-found UI with `noindex`. Status is 200 because the 404 happens after streaming starts, which the Next docs say is expected |
| AniList image through `/_next/image` | 200 |
| **Not run:** in-browser interaction (watchlist toggle, sign-in dialog, search debounce, tabs keyboard nav, hydration warnings in the console) | No browser automation is installed. Needs a manual pass |
| **Not run:** unit or e2e tests | Vitest and Playwright are not installed |

## Known issues

- `public/images/eclipse-hero.png` (the home hero artwork the design references) is not in the repo. The hero shows the design's gradient fallback until it is added.
- Unknown-ID routes return HTTP 200 with the not-found UI rather than 404, because the lookup happens inside Suspense (expected behaviour with streaming).
- The create-next-app SVGs in `public/` (`next.svg`, `vercel.svg`, …) are now unused but were left in place.

## Developer actions required

1. **Add the hero image** (pending): save the design's artwork as `public/images/eclipse-hero.png`. Without it the hero uses the gradient fallback.
2. **Manually check in a browser** (pending): run `npm run dev` and try the watchlist toggle, sign-in dialog, header search, the detail tabs (arrow keys) and the demo profile logging. Watch the console for hydration warnings.
3. No environment variables are needed: AniList's public API takes no key.

## AGENTS.md updates

- Section 3: the `src/` layout above is now in place. Route files stay thin and compose from `features/` and `components/`.
- Section 9: all AniList access goes through `src/lib/anilist/service.ts`, never from Client Components.
- New rule worth adding: browser-persisted state must use `useLocalStore` (or `use(browser())`), never read `localStorage` inside a `useState` initializer, to avoid hydration mismatches.

## Recommended next step

Add Vitest and cover `lib/anilist/mappers.ts`, `lib/utils/format.ts` and `features/social/viewing-history.ts` (all pure functions), then replace the structural checks in `lib/anilist/client.ts` with Zod schemas.
