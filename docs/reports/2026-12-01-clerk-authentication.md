# 03 · Clerk authentication, Supabase user data and protected routes

Status: implemented, built and verified end to end on the production build (signed-out and signed-in), after the developer fixed the Supabase integration and clock. See "Update: re-verified" at the end. Browser clicking itself is still unverified.

## Goal

Real accounts replace the local demo profile, while the design's look stays the same. People sign up and sign in with Clerk; their profile and watchlist live in Supabase; the watchlist, friends, profile and account pages need an account.

## Decisions

- **Custom forms on Clerk v7 hooks** (`useSignIn`, `useSignUp`) instead of Clerk's prebuilt components, so the design's dialog, wordmark, inputs and crimson button stay. Sign-in and sign-up share one dialog. `/sign-in` and `/sign-up` render the same forms full-page for protected-route redirects.
- **Sign-up fields added:** name, username, favourite genre (optional), plus email and password. The username is checked against Supabase before the Clerk account is created. The name goes to Clerk `firstName`/`lastName`. The Yoru fields travel in `unsafeMetadata` and become the Supabase profile on `/welcome`.
- **Clerk config changed through the Clerk MCP:** first and last name enabled, both optional (previously disabled, so Clerk would have rejected them). Dry run first, then applied. Nothing else changed. The 15-character password minimum is the existing instance setting, and the form says so.
- **`/welcome` is the single "ensure profile" step:** email sign-ups are created automatically, while Google sign-ups and username clashes get a short form.
- **Protection:** `requireProfile()` (`auth.protect()` + profile check) in each protected page, inside `<Suspense>`. `proxy.ts` stays a bare `clerkMiddleware()`, per Clerk v7 guidance (`createRouteMatcher` is deprecated). Protected: `/watchlist`, `/friends`, `/profile/[id]`, `/account`, `/welcome`. Browsing and the player stay public.
- **Watchlist → Supabase.** Toggling re-fetches the title from AniList on the server and caches it in `anime` with the service role (never trusting the client's copy), then writes `library_entries` as the user. A client provider holds saved IDs, updates optimistically, and rolls back with a message on failure. Signed-out visitors who press + get the sign-in dialog.
- **Own profile (`/profile/me`):** name, username, favourite genre, avatar colour and status come from Supabase, and the status saves there. Viewing stats and activity stay sample data, now labelled "Sample viewing stats".
- **New dependency:** `@supabase/supabase-js` (needed for any Supabase access; Clerk handles sessions, so `@supabase/ssr` isn't needed). All Supabase access is server-side.

## Out of scope

- Real friends, activity feed and achievements (still the fictional demo, now behind sign-in).
- Profile editing beyond status (name, username, visibility settings).
- Clerk `user.deleted` webhook to delete Supabase data.
- Forgot-password flow (the "Email me a code instead" sign-in covers getting back in).
- Vitest/Playwright (not installed).

## Steps

### 1. Files

- **Created:**
  - `.env.example`
  - `docs/architecture/authentication.md`
  - this report
  - `src/app/error.tsx`, `src/app/sso-callback/page.tsx`, `src/app/welcome/page.tsx`
  - `src/lib/supabase/{env,server,admin}.ts`
  - `src/features/authentication/{auth-ui,auth-page,sign-in-form,sign-up-form,sign-out-button,welcome-form,profile,profile-actions,profile-fields}.ts(x)`
  - `src/features/library/{anime-rows,library-server,library-actions,use-watchlist}.ts(x)`
- **Modified:**
  - `src/app/{layout,account/page,friends/page,profile/[id]/page,watchlist/page}.tsx`
  - `src/app/sign-in/…/page.tsx`, `src/app/sign-up/…/page.tsx`
  - `src/components/layout/site-header.tsx`, `src/config/site.ts`
  - `src/features/authentication/{sign-in-dialog,account-view}.tsx`
  - `src/features/catalog/home-cta.tsx`, `src/features/library/watchlist-view.tsx`, `src/features/social/social-profile.tsx`
  - `.gitignore` (allow `.env.example`), `README.md`, `docs/architecture/database.md`, `package.json`, `package-lock.json`
- **Deleted:** `src/features/authentication/use-profile.ts` (demo profile) and `src/features/library/use-watchlist.ts` (localStorage watchlist). Watchlists saved in the browser by the demo are not migrated.

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint src` | Pass |
| `npx next build` | Pass. All routes partially prerendered. The first build failed on `usePathname()` in the dialog provider, which was fixed |
| `next start`, signed out: `/`, `/series`, `/anime/154587`, `/sign-in`, `/sign-up`, `/sso-callback` | 200, render normally |
| `next start`, signed out: `/watchlist`, `/friends`, `/profile/me`, `/profile/aki`, `/account`, `/welcome` | Redirect to `/sign-in?redirect_url=<page>` (streamed, HTTP 200 + redirect) |
| Clerk session token claims (temporary test user) | `role: authenticated`, `sub` = Clerk user ID. Correct |
| Signed-in request to `/account` (test user's session cookie) | Clerk accepted the session; the page reached Supabase as the user. **Supabase rejected the token:** "No suitable key or wrong key type" |
| Same token sent directly to Supabase REST | Same rejection, so the Supabase integration is the cause, not the app |
| Browser interaction (dialog, Google, code entry, toggles) | **Not run.** No browser automation available |
| Unit / e2e tests | **Not run.** Vitest and Playwright are not installed |

The temporary Clerk test user and its sessions were deleted or revoked afterwards.

## Known issues

- **Supabase doesn't trust this Clerk instance yet.** Supabase returns `PGRST301: No suitable key` for valid Clerk tokens. Until this is fixed, signed-in pages show the new error page, and profile creation, watchlist and status saves fail. The Clerk side is done (the token has the role claim).
- **This computer's clock is about 67 seconds behind** (Clerk's API reported 14:21:55 UTC while local time was 14:20:48). Clerk allows 5 seconds of skew, so locally you may see sign-in loops or "token not active yet" in development.
- Protected URLs return HTTP 200 with a streamed redirect rather than 307 (expected with streaming; no protected content renders).
- Friends, activity, stats and achievements are still demo data.

## Developer actions required

1. **Fix Supabase third-party auth** (pending, blocking): in the Supabase dashboard, open project `yoru` (`blgaexaceqmryuohmrfd`) → Authentication → Sign In / Providers → Third-Party Auth. Add (or correct) the Clerk integration with domain `sweet-hermit-2834.clerk.accounts.dev`. If you added it to another project (e.g. cinewave), add it to `yoru` too.
2. **Sync your clock** (pending): Windows Settings → Time & language → Date & time → "Sync now" (turn on "Set time automatically").
3. **Manual browser pass** (pending): `npm run dev`, then try sign-up (use `you+clerk_test@example.com`, code `424242` in development), sign-in, Google, the + buttons, watchlist, status update and sign-out.

## AGENTS.md updates

- §8: Clerk is the identity provider. Supabase access goes through `src/lib/supabase/server.ts` (user token) or `admin.ts` (service role, server-owned writes only).
- §2/§13: protected pages call `requireProfile()` inside `<Suspense>`; server actions check auth themselves; keep `proxy.ts` as a bare `clerkMiddleware()`.

## Recommended next step

After action 1, repeat the signed-in check, then make friends real: user search over `profiles`, and requests and accepts on `friendships`. The schema and access rules are already in place.

## Update: re-verified after developer actions

The developer added the Clerk integration in Supabase and synced the clock. Re-ran the checks against `next start`, using a temporary Clerk test user (created through the Clerk MCP, with sign-up details set in `unsafeMetadata` via the MCP, as an email sign-up would).

| Check | Result |
| --- | --- |
| Clock | Local time matches Clerk's API to the second |
| Clerk token → Supabase REST | 200 (previously 401 "No suitable key") |
| `/account` with no profile yet | Redirects to `/welcome?next=/account` |
| `/welcome` | Created the profile from the sign-up details (handle, name, favourite genre); preferences row auto-created; redirected to `/account` |
| `/account` | Renders "Hey, Yoru Test", `@yoru_e2e`, "Fantasy fan", "0 titles on your watchlist" |
| `checkHandleAvailable` | Taken → "That username is taken"; free → available; invalid → format message |
| `toggleWatchlist(154587)` on → `listSavedIds` → off | `saved: true` → `[154587]` → `saved: false`; `anime` row cached from AniList ("Frieren: Beyond Journey’s End") |
| `updateStatusAction` | Saved; shown on `/profile/me` |
| Signed-out server action calls | `toggleWatchlist` refused ("Sign in to save titles."); `updateStatusAction` blocked by `auth.protect()` (status unchanged in the database) |

**Cleanup:** the Clerk test user was deleted and its session revoked. Deleting the test profile in Supabase was **declined**, so the row `profiles.handle = 'yoru_e2e'` (Clerk ID `user_3MsNMExTjfc5JRpNBKl3UumFY2a`) remains, with its preferences row. It is orphaned, because its Clerk user no longer exists. The cached `anime` row for 154587 is legitimate metadata and was kept.

Still not verified: interacting in a real browser (dialog, Google redirect, typing codes), because no browser automation is available.
