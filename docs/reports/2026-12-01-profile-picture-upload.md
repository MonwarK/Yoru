# Change profile picture

Status: implemented. Database policies were tested on the live project. The upload flow has not been tried in a browser.

## Goal

On their own profile page, a user can click their avatar to upload a profile picture, or remove it. The picture replaces the coloured initials on their profile, their activity cards and in friends lists, search results and suggestions.

## Decisions

- **Storage:** Supabase Storage, a public `avatars` bucket (the developer's choice). Files go at `<clerk user id>/<uuid>.<ext>`. The public URL is saved to the existing `profiles.avatar_url` column.
- **Placement:** on the user's own `/profile/me` page (the developer's choice). Clicking the avatar opens a file picker. "Remove picture" appears when there is one.
- **Resizing in the browser:** the image is centre-cropped to a square and scaled to 512 px WebP (JPEG where the browser can't encode WebP) before upload. This keeps phone photos well under the limits.
- **Server checks:** the server checks the file type from the file's bytes (PNG, JPEG or WebP only), not from what the browser declared, and rejects files over 1.5 MB. The bucket enforces the same type and size limits.
- **Runs as the user:** the upload uses the user-scoped Supabase client, not the service role, so Storage policies apply.
- **New file name each time:** every upload gets a new name, so no one sees a cached old picture. The user's older files are deleted afterwards (if that fails, it's only logged).
- **Defence in depth on `avatar_url`:** a database constraint requires the user's own folder in the path, and the app renders only URLs on this project's Supabase host.
- **Server action body limit** raised to 2 MB (`experimental.serverActions.bodySizeLimit`). The Next.js default is 1 MB.

## Out of scope

- Cropping or zooming before upload (it always centre-crops).
- Showing the picture in the site header. The header shows the first name only, as before.
- Changing the avatar colour.
- Removing pictures when an account is deleted. There is no Clerk deletion webhook yet (already noted in `database.md`).

## Steps

### 1. Database

- Created `supabase/migrations/20261201201451_avatar_storage.sql`: the `avatars` bucket, owner-only list/insert/delete policies on `storage.objects`, and a stricter `profiles_avatar_url_check`.
- Applied it to the `yoru` project through the Supabase MCP. The local file was renamed to the version Supabase recorded.

### 2. App

- Created `src/features/social/avatar.ts`: limits, `detectAvatarType`, `safeAvatarUrl`.
- Created `src/features/social/avatar.test.ts`.
- Created `src/features/social/avatar-actions.ts`: `uploadAvatarAction`, `removeAvatarAction`.
- Created `src/features/social/avatar-editor.tsx`: the click-to-change avatar, in-browser resizing, an instant preview, and status messages.
- Modified `src/features/social/friend-avatar.tsx`: shows the picture when there is one and falls back to initials if it fails to load. Size and shape can now be set.
- Modified `src/features/social/person.ts`, `friends-data.ts` and `profile-data.ts`: select and pass `avatar_url`, filtered through `safeAvatarUrl`.
- Modified `src/features/social/user-profile.tsx`: the editor on your own profile, the picture on other people's profiles and on activity cards.
- Modified `next.config.ts`: `next/image` allows the avatars bucket (built from `NEXT_PUBLIC_SUPABASE_URL`), and the server action body limit is now 2 MB.
- Modified `docs/architecture/database.md`: migration table, `profiles` row, new "Profile pictures (Storage)" section.

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx vitest run` (19 tests, 4 new for avatars) | Pass |
| `npx eslint src next.config.ts` | Pass |
| `npm run build` | Pass |
| Supabase security advisors | No new findings. One existing intentional warning (`achievement_progress` is `SECURITY DEFINER`) |
| Storage RLS as simulated Clerk users (rolled back) | User A can insert in their own folder and see their file. Inserting into user B's folder is denied. B sees none of A's files |
| `avatar_url` constraint (rolled back) | Own-folder URL accepted. Arbitrary host URL and another user's folder rejected |
| Delete policy | Not exercised directly: Supabase blocks SQL deletes on storage tables. It uses the same folder rule as the tested select policy |
| Upload, preview, replace and remove in a browser | **Not run** |

## AGENTS.md updates

None. Note for later work: profile pictures are public by URL even when a profile is `friends` or `private`. This is documented in `database.md`.
