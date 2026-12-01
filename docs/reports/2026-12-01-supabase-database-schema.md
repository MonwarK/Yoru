# 02 · Supabase database schema

Status: applied to the Supabase project `yoru` and smoke-tested there. The app is not yet wired to it. See "Update: project created" at the end.

## Goal

Give Yoru a real database for what the design shows: profiles, friends and friend requests, watchlist and episode tracking, the activity feed with likes, achievements, and user preferences. Each user's data is protected by Row Level Security.

## Decisions

- **Auth: Clerk** (developer's choice, matching the uncommitted Clerk work). User IDs are Clerk IDs (`text`), read from the JWT `sub` claim through Supabase third-party auth. This replaces AGENTS.md §8's assumption of Supabase Auth.
- **Project:** the developer chose a new `yoru` project in `eu-west-2`. Creation failed because the organisation administrator is at the free-plan project limit, so the migrations exist only in the repo.
- **Scope from the design:** profile fields come from the friends and profile pages (handle, bio, status, avatar colour, favourite genre). Friend states (incoming, outgoing, friends), activity kinds (`started`, `watched`, `completed`) and likes match `friends-view.tsx`. The five achievements are the design's, minus "All caught up" (complete all six demo titles), which only makes sense for demo data.
- **Watchlist = a library entry with status `planned`.** One table holds all AGENTS.md §6 library states plus favourites.
- **Activity and achievements are written by triggers, never by clients**, so the feed and unlocks always match the library. Lowering an episode count deletes activity that no longer holds and re-locks achievements, as the design's "remove last episode" does.
- **`anime` is a metadata cache that only the service role can write**, so users can't plant fake titles in friends' feeds.
- **Two visibility settings per profile:** `profile_visibility` (default `public`) and `activity_visibility` (default `friends`), plus blocking.
- **No dependencies added to the project.** PGlite for testing was installed in a temporary scratch folder only.

## Out of scope

- Wiring the app to Supabase. The UI still uses the localStorage demo stores (`useWatchlist`, `useProfile`, the social mock data).
- Extension configuration tables (AGENTS.md §8), deferred until the extension API is designed.
- Comments, notifications and a profile-handle onboarding flow.
- Generated TypeScript types (these need a live project).

## Steps

### 1. Migrations

- **Created:**
  - `supabase/migrations/20261201120000_identity_and_social_graph.sql`
  - `supabase/migrations/20261201120100_anime_library_tracking.sql`
  - `supabase/migrations/20261201120200_activity_feed.sql`
  - `supabase/migrations/20261201120300_achievements.sql`
  - `docs/architecture/database.md`
  - this report
- **Modified:** `README.md` (Database section).
- **Deleted:** none.

The table reference, access rules and setup steps are in `docs/architecture/database.md`.

## Verification

| Check | Result |
| --- | --- |
| Applied all four migrations to PGlite (Postgres 17, WASM) with Supabase's roles, default grants and a stubbed `auth.jwt()` | Pass |
| Scripted access tests run as different users (profiles, column grants, friendships, library, activity trigger, likes, achievements, RPC, playback privacy, visibility, blocking, cascade delete) | **51 passed, 0 failed** |
| Applied to a real Supabase project | **Not run.** Project creation was refused (free-plan limit) |
| Supabase security and performance advisors | **Not run** (needs a project) |
| Clerk token → RLS end to end | **Not run.** The tests set the `sub` claim directly |
| `tsc`, ESLint, build | Not run. No TypeScript changed |

The test script is at `…/scratchpad/pgtest/test.mjs`, outside the repo. It is not a committed test suite.

## Known issues

- PGlite is not Supabase. `auth.jwt()`, roles and default privileges were imitated. The real platform can differ, for example in extra default grants or the Data API's schema exposure.
- Friend requests in both directions: if B already requested A, A's request fails with a unique-violation error. The app should offer "Accept" instead.
- `anime.episodes` changes (an airing show gaining episodes) don't re-run achievement recalculation until the user's library next changes.

## Developer actions required

1. **Make room for the project** (pending): upgrade "MonwarK's Org" to Pro, or free a slot by deleting or transferring a project the admin no longer needs. Then ask me to create `yoru` (eu-west-2) and apply the migrations.
2. **Connect Clerk to Supabase** (pending): see the Setup section of `docs/architecture/database.md`.
3. **Environment variables** (pending, once the client is wired up): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.

## AGENTS.md updates

- §8: identity is Clerk via Supabase third-party auth. User IDs are text Clerk IDs, and policies use `private.requesting_user_id()`, not `auth.uid()`.
- §8: activity and achievements are database-maintained. Never insert them from the app.
- §9: `anime` rows are written only server-side with the service role, from AniList data the server fetched.

## Recommended next step

Once the project exists: apply the migrations, run the advisors, generate types into `src/lib/supabase/`, and replace `useWatchlist` with a Supabase-backed library (server action that upserts `anime`, then the `library_entries` row).

## Update: project created

A second creation attempt succeeded: project `yoru`, ref `blgaexaceqmryuohmrfd`, eu-west-2, Postgres 17.

- **Applied** all four migrations through the Supabase MCP. The local files were **renamed** to the versions Supabase recorded (`20261201135837_…`, `…135855_…`, `…135909_…`, `…135924_…`) so `supabase db push` won't re-apply them.
- **Created** `src/lib/supabase/database.types.ts`, generated from the live schema.
- **Modified** `docs/architecture/database.md` (project ref, migration names, setup steps).

| Check | Result |
| --- | --- |
| Smoke test on the live database: two users, the real `authenticated` and `anon` roles, rolled back afterwards | Pass. Preferences auto-created; activity and achievement triggers fired; users denied writing `anime`; a non-friend saw no library and no achievement progress; `anon` denied `profiles` but could read `anime`. No rows left behind (0 profiles, 0 anime, 5 achievements) |
| Security advisor | 1 warning: `public.achievement_progress` is a `SECURITY DEFINER` function callable by `authenticated`. **Intentional:** it checks `can_view_activity` itself and is not executable by `anon` |
| Performance advisor | 13 × "unused index" (INFO). Expected on an empty database |
| `npx tsc --noEmit` | Pass |
| `npx eslint src/lib/supabase` | Pass |
| Clerk token → RLS end to end | **Not run.** The Clerk integration isn't configured yet |

Remaining developer actions: connect Clerk to Supabase (action 2 above) and add the environment variables (action 3). Action 1 is done.
