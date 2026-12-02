# Shared UI components from the design library

Status: implemented (type-checked, linted, tested, built, pages smoke-tested; not visually compared in a browser)

## Goal

Every element on the design library page (`/design`) is a reusable component in `src/components/ui/`, and the rest of the app uses those components instead of repeating the same class strings.

## Decisions

- **Components (one file each):** `Button`, `ButtonLink` and `buttonClass` (variants `primary`, `accent`, `secondary`, `outline`, `quiet`; sizes `md`, `lg`); `IconButton` (`outline`, `ghost`, `overlay`, with a required `label`); `Badge` (`accent`, `fresh`, `outline`) and `Rating`; `SearchField`; `Switch`; `FilterPill` and `FilterPillLink`; `Panel`; `EmptyState`. There's also a `cx` class-join helper in `src/lib/utils/cx.ts`.
- **No new dependency.** The project has no `class-variance-authority` or `tailwind-merge`, so variants are plain typed maps. `className` is documented as layout-only (margins, width), because overriding a variant's classes isn't reliable without a merge library.
- **Accessibility built in:** `IconButton` can't be used without an accessible name. `Switch` uses `role="switch"` with `aria-checked`; the old preview used `aria-pressed`. `FilterPill` sets `aria-pressed`, and `FilterPillLink` sets `aria-current="page"`. `Rating` adds hidden "Rated" text for screen readers. `EmptyState` takes a heading level so page outlines stay correct.
- **The design library wins where copies disagreed.** Where the app and the design page used slightly different values for the same element, the design page's tokens were used. The visible differences are listed below.
- **Design-page-only pieces** (section header, colour swatch, type sample) moved to `src/features/design-system/showcase-parts.tsx`. They aren't app components.
- **Removed** `src/components/ui/button-styles.ts`. All its users moved to the new components; `primaryDeep` had no users.
- **The design page gained** an "Accent action" button and a "07 · Empty states" section, so every shared component is shown.

## Visible differences (please review)

| Where | Before | After |
| --- | --- | --- |
| Genre pills (home, series, movies, search), unselected | `bg-elevated` (#191A20) | `bg-pill` (#25262E), as on the design page |
| Anime card "TRENDING"-style tag | `#E74047`, hard-coded | `crimson-deep` token (#B92E38), as on the design page |
| Primary button hover (404, sign in to watch, empty catalog) | `red-500` | `crimson-deep` |
| Empty catalog button | `bg-red-500` | `bg-crimson` (primary) |
| Card save button focus | white ring | the app's standard crimson focus outline |
| Error page buttons | `border-white/25`, `px-5` | outline variant: `border-white/20`, `px-4` |
| Friends search | no clear button | has a clear (×) button |

## Not changed

- The header's search panel. It has its own close button, Escape handling and autofocus, which `SearchField` doesn't cover. It could use it later through `inputProps`.
- Other inline buttons that differ meaningfully from a variant (episode tiles, watch-page episode navigation, auth forms, the watchlist toggle, home hero and call-to-action) and the remaining `rounded-xl border bg-surface` blocks. Moving these is follow-up work and changes how they look.

## Steps

### 1. Components

- Created in `src/components/ui/`: `button.tsx`, `icon-button.tsx`, `badge.tsx`, `search-field.tsx`, `switch.tsx`, `filter-pill.tsx`, `panel.tsx`, `empty-state.tsx`. Created `src/lib/utils/cx.ts`.

### 2. Design page

- Rewrote `src/features/design-system/component-showcase.tsx` to use only shared components. Created `showcase-parts.tsx`.

### 3. Use across the app

- Modified `components/anime/anime-card.tsx` (Badge, Rating, IconButton), `components/anime/anime-grid.tsx` (EmptyState, ButtonLink), `components/ui/retry-button.tsx`, `features/catalog/genre-filter.tsx` (FilterPillLink), `features/social/friends/friends-view.tsx` (buttonClass, SearchField, EmptyState), `features/social/profile/user-profile.tsx` (buttonClass, EmptyState), `features/social/activity/load-more-button.tsx`, `features/authentication/account-view.tsx`, `app/error.tsx`, `features/anime/anime-error.tsx`, `app/not-found.tsx` and `features/playback/sign-in-to-watch.tsx`.
- Deleted `src/components/ui/button-styles.ts`.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 46/46 passed (no new tests; these are presentational components)
- `npx next build`: passed
- `next start` smoke test: `/design`, `/`, `/series` and `/anime/154587` returned 200, and `/does-not-exist` returned 404. `/design` renders the `role="switch"` toggle, and catalog pages render `Rating`.
- Not run: a visual comparison in a browser, and checks of signed-in pages (friends, profile, account).

## AGENTS.md updates

Applied at the developer's request: §5 now has a "Shared UI components" section (component table and rules), and §3 has a "Folder organisation" section.
