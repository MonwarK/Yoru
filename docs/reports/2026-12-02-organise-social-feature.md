# Organise the social feature folder

Status: done (type-checked, linted, tested, built; no behaviour change intended)

## Goal

`src/features/social/` is grouped by area instead of 17 loose files, and each file holds one concern.

## Decisions

- **Subfolders by area:** `activity/`, `avatar/`, `friends/`, `profile/`, with only cross-cutting files at the top (`person.ts`, `action-helpers.ts`). Other feature folders stay flat because they're small.
- **Shared types live with activity:** `ActivityItem` and `FeedItem` moved to `activity/activity.ts`. `friends-data` no longer imports its activity type from `profile-data`.
- **Activity queries in one place:** `fetchProfileActivity` (from `profile-data`) and `fetchFriendFeed` (from `friends-data`) moved to `activity/activity-data.ts`. They now share one row-to-item mapper instead of two copies of it.
- **Server actions split by area:** `social-actions.ts` became `friends/friend-actions.ts` (search, request, accept, remove) and `activity/activity-actions.ts` (like, load-more pages). The shared helpers (`Result`, `USER_ID`, `UUID`, `signedIn`, `fail`) are in `action-helpers.ts` (server-only), so they aren't duplicated.
- **`PERSON_FIELDS`** moved from `friends-data` to `person.ts`, next to `toPersonCard`, which needs those columns.
- **Renamed:** `activity-page.ts` became `activity/activity.ts`, since it now holds the item types as well as pagination. No components were renamed.

## Layout

```
social/
├── action-helpers.ts
├── person.ts
├── activity/  activity.ts, activity.test.ts, activity-data.ts, activity-actions.ts, use-paged-list.ts, load-more-button.tsx
├── avatar/    avatar.ts, avatar.test.ts, avatar-actions.ts, avatar-editor.tsx, friend-avatar.tsx
├── friends/   friends-data.ts, friends-view.tsx, friend-actions.ts
└── profile/   profile-data.ts, profile-stats.ts, profile-stats.test.ts, user-profile.tsx
```

## Noticed, not changed

- `profile/user-profile.tsx` has its own `activityText` alongside the shared one in `person.ts`, with slightly different wording ("Watched the movie", "Started watching (up to episode N)"). Merging them would change on-screen text, so they were left as they are.
- Older reports in `docs/reports/` still mention the old paths. They're kept as history.

## Steps

### 1. Restructure

- Moved files with `git mv` so history follows them.
- Created `action-helpers.ts`, `activity/activity-data.ts` and `activity/activity-actions.ts`.
- Modified `person.ts`, `activity/activity.ts`, `friends/friend-actions.ts`, `friends/friends-data.ts`, `friends/friends-view.tsx`, `profile/profile-data.ts`, `profile/user-profile.tsx`, `src/app/friends/page.tsx` and `src/app/profile/[id]/page.tsx` for the moved code and imports.
- Updated the `safeAvatarUrl` path in `docs/architecture/database.md`.

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 46/46 passed (same tests, in their new folders)
- `npx next build`: passed (`/friends` and `/profile/[id]` still Partial Prerender)
- `grep` for the old module paths in `src`, `docs/architecture`, `README.md` and `AGENTS.md`: none left.
- Not run: a browser check. Nothing user-facing should differ.

## AGENTS.md updates

None
