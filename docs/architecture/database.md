# Database (Supabase Postgres)

Migrations live in [`supabase/migrations/`](../../supabase/migrations/) and are applied in filename order. They are applied to the Supabase project **`yoru`** (ref `blgaexaceqmryuohmrfd`, eu-west-2, URL `https://blgaexaceqmryuohmrfd.supabase.co`). Local filenames match the versions recorded on the project, so `supabase db push` treats them as applied.

| Migration | Contents |
| --- | --- |
| `20261201135837_identity_and_social_graph` | `private` helper schema, `profiles`, `user_preferences`, `friendships`, `user_blocks` |
| `20261201135855_anime_library_tracking` | `anime` (AniList cache), `library_entries`, `episode_progress` |
| `20261201135909_activity_feed` | `activities`, `activity_likes`, and the trigger that writes activity |
| `20261201135924_achievements` | `achievements`, `user_achievements`, and the `achievement_progress()` RPC |
| `20261201201451_avatar_storage` | Public `avatars` Storage bucket and its policies; tightens `profiles.avatar_url` |

## Identity: Clerk, not Supabase Auth

Users sign in with Clerk. Supabase trusts Clerk session tokens through its **third-party auth** integration, so the Clerk user ID is the JWT `sub` claim. As a result:

- User ID columns are `text` (e.g. `user_2abc…`), not UUIDs, and nothing references `auth.users`.
- Policies identify the caller with `private.requesting_user_id()`, which returns `auth.jwt() ->> 'sub'`.
- Ownership columns (`user_id`, `requester_id`, …) default to the caller, so clients can leave them out on insert.
- Clerk does not create a profile row. The app creates it on `/welcome` right after sign-up (see [authentication.md](authentication.md)). Deleting the profile cascades to all of that user's data. A Clerk `user.deleted` webhook should do this (not built yet).

## Tables

| Table | Purpose | Who can read | Who can write |
| --- | --- | --- | --- |
| `profiles` | Name, handle, bio, status, avatar colour, profile picture URL, favourite genre, two visibility settings | Per `profile_visibility`, plus the other side of a friend request | Owner (limited columns) |
| `user_preferences` | Playback and display settings. Created automatically with the profile | Owner | Owner |
| `friendships` | One row per pair: `pending` = request, `accepted` = friends | Both sides | Insert: the sender. Accept: only the recipient. Delete (decline/cancel/unfriend): either side |
| `user_blocks` | Blocks. Blocking deletes any friendship or request | Blocker | Blocker |
| `anime` | AniList metadata snapshot (title, cover, genres, format, episode count) | Everyone, including anonymous visitors | **Service role only** |
| `library_entries` | Watchlist and tracking: status (`watching`, `completed`, `planned`, `paused`, `dropped`), episodes watched, score, favourite | Owner, plus others per `activity_visibility` | Owner |
| `episode_progress` | Resume position per episode | Owner | Owner |
| `activities` | Feed items: `started`, `watched` (episode N), `completed`, with an optional note and like count | Owner, plus others per `activity_visibility` | **Written by trigger only.** The owner can edit the note or delete the item |
| `activity_likes` | Likes on activity | Anyone who can see the activity | Users like what they can see and remove their own likes |
| `achievements` | Definitions (reference data, seeded) | Everyone | Migrations only |
| `user_achievements` | Unlocks | Owner, plus others per `activity_visibility` | **Recalculated by trigger only** |

### Visibility

`public.visibility` is `public` (any signed-in user), `friends` (accepted friends) or `private` (only you).

- `profile_visibility` (default `public`) controls the profile row. A `friends` profile cannot be found by strangers, but whoever is on the other side of a request it sent can still see it.
- `activity_visibility` (default `friends`) controls the library, activity feed and achievements together.
- If someone blocks you, you can no longer see their profile, library, activity or achievements, and neither of you can send the other a friend request.
- Anonymous requests can read only `anime` and `achievements`.

## Behaviour the database owns

- **Activity.** Adding a title as `planned` records nothing. The first logged episode records `started`, later ones record `watched` for episode N, and reaching `completed` records `completed`. Lowering the count (a correction) deletes `completed` and any `watched` items past the new count, as the profile page's "remove last episode" does in the design.
- **Library consistency.** Progress cannot exceed the title's known episode count. `completed` sets progress to the total. `started_at` and `completed_at` fill themselves in.
- **Achievements.** Recalculated after every library change, so a correction can re-lock one. `achievement_progress(target)` returns current/goal for every achievement, or no rows if the target's activity is hidden from you.
- **Like counts** are kept in step by trigger.

## Profile pictures (Storage)

Pictures live in the public `avatars` bucket at `<clerk user id>/<uuid>.<ext>` (PNG, JPEG or WebP, at most 1.5 MB). The browser crops and resizes them to 512 px before upload.

- **Reading:** anyone with the URL (public bucket). They appear on profiles and in friends lists, so treat them as public even when a profile is `friends` or `private`.
- **Writing:** the upload server action runs as the user. Storage policies let a user list, upload and delete files only in their own folder. The action checks the file type from its bytes, saves the public URL to `profiles.avatar_url`, and deletes the user's older files.
- **`avatar_url` check:** it must be `https://` and contain `/storage/v1/object/public/avatars/<own id>/`. The host isn't checked in SQL; the app renders only URLs that start with `NEXT_PUBLIC_SUPABASE_URL` (`safeAvatarUrl` in `src/features/social/avatar/avatar.ts`).

## Writing anime metadata

`anime` rows must exist before a title can be added to a library (foreign key). A server-side action fetches the title from AniList through `src/lib/anilist/service.ts`, upserts it into `anime` with the **service role key**, then inserts the library entry as the user. Clients cannot write `anime`, which stops users planting fake titles in friends' feeds.

## Security notes

- Helper and trigger functions live in the `private` schema, which the Data API does not expose. They are `SECURITY DEFINER` with an empty `search_path`, and only the policy helpers are executable by `authenticated`.
- Clients can update only specific columns (column-level grants). For example, a recipient can change a friendship's `status` but not who sent it.
- `public.achievement_progress` is `SECURITY DEFINER`, but it checks `can_view_activity` itself and is not executable by `anon`.

## Setup

1. Done for `yoru`. For another environment, run `supabase link --project-ref <ref>` and then `supabase db push`.
2. **Clerk ↔ Supabase** ([Supabase guide](https://supabase.com/docs/guides/auth/third-party/clerk)): run Clerk's [Connect with Supabase](https://dashboard.clerk.com/setup/supabase) setup, which adds the `role: authenticated` claim to session tokens. Then add a Clerk integration under Supabase → Authentication → Third-Party Auth. For a local Supabase stack, add `[auth.third_party.clerk]` with `enabled = true` and your Clerk `domain` to `supabase/config.toml`. Third-party MAUs are billed past your plan's quota.
3. In the app, create the Supabase client with Clerk's session token: `createClient(url, publishableKey, { accessToken: async () => session?.getToken() ?? null })` in the browser, or `(await auth()).getToken()` on the server.
4. Types are generated in `src/lib/supabase/database.types.ts`. Regenerate after every schema change: `npx supabase gen types typescript --project-id blgaexaceqmryuohmrfd > src/lib/supabase/database.types.ts`.

Environment variables (add them to `.env.example` when the client is wired up): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and the server-only `SUPABASE_SERVICE_ROLE_KEY` (for `anime` upserts and Clerk webhooks; never expose it to the browser).
