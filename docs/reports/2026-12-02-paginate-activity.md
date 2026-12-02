# Paginate activity on profile and friends pages

Status: implemented (unit-tested and built, filter syntax checked against Supabase; not yet checked in a browser)

## Goal

Profile pages and the friends feed show activity 6 items at a time with a "Load more" button, instead of cutting off at 30 items (profile) or 40 items (friends feed).

## Decisions

- **"Load more" button**, not infinite scroll or numbered pages. It suits a newest-first feed and keeps the footer reachable.
- **Keyset (cursor) pagination** on `(created_at desc, id desc)`, not offsets. A new activity arriving between loads can't shift items, so nothing is duplicated or skipped. The cursor is the last row's exact `created_at` (microseconds) plus its `id`, and the server validates it before use.
- **Friends feed filters moved to the server.** The friend filter and the type filter (Watched, Started, Completed) used to filter only the 40 loaded items in the browser. Now changing a filter fetches a filtered first page, so filtered views reach older activity too. The list dims while it loads.
- **"Activity updates" count:** this stat now shows the total count (`count: "exact"` on the first page) rather than the number loaded.
- **Security:** the server actions check sign-in and validate every input. The friends feed reads the viewer's friends from the database, so a client can't ask for a non-friend's feed, and a `friendId` filter must be one of those friends. Row-level security still applies each person's activity visibility on every page.
- **Refreshes:** after `router.refresh()` (for example, accepting a friend or changing progress), the list goes back to the new first page. Later responses win when requests overlap.

## Known limitations

- Pages already loaded are lost on refresh. You go back to the first 6 items.
- Like states for items in later pages come from the same per-page query, so they're accurate. Liking still updates in place, as before.
- `docs/architecture/authentication.md` still says friends and activity are sample data. That was already out of date before this change and wasn't touched.

## Steps

### 1. Pagination

- Created `src/features/social/activity-page.ts` (page type, cursor encode/parse, keyset filter, `toPage`) and `activity-page.test.ts`.
- Created `src/features/social/use-paged-list.ts` (client list state) and `load-more-button.tsx`.
- Modified `src/features/social/profile-data.ts`: `ProfileView.activities` became `activity: Page<ActivityItem>`, and `fetchProfileActivity` is new.
- Modified `src/features/social/friends-data.ts`: `feed` is now a page with `total`; `fetchFriendFeed` (with friend and type filters) and `loadFriendPeople` are new.
- Modified `src/features/social/social-actions.ts`: new `loadProfileActivityPage` and `loadFriendFeedPage` server actions.
- Modified `src/features/social/user-profile.tsx` and `friends-view.tsx` to use the paged lists, server-side filters and "Load more".

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 46/46 passed (11 new: cursor round trip and rejection of malformed or injected cursors, filter string, page splitting, kind validation)
- `npx next build`: passed (`/friends` and `/profile/[id]` still Partial Prerender)
- Keyset filter against the real Supabase project as an anonymous visitor: the query was accepted (it returned the expected `42501` permission error, not a syntax error), while a deliberately malformed control query returned `22P02`.
- Not run: a signed-in browser check with more than 6 activity items. To do it, open your profile and the friends page, click "Load more", and confirm older items append with no duplicates. On the friends page, pick a friend or type and confirm older matching items load.

## AGENTS.md updates

None
