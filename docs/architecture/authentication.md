# Authentication (Clerk) and user data

Clerk owns sign-in. Supabase stores Yoru's user data and trusts Clerk session tokens through third-party auth (see [database.md](database.md)).

## Flows

| Flow | Path |
| --- | --- |
| Sign in | Header "Sign in" opens the design's dialog (`SignInDialogProvider`). Email + password, an emailed one-time code, or Google. A new-device check (`needs_client_trust`) is answered with an emailed code. |
| Sign up | Header "Join the adventure" opens the dialog on sign-up. It collects **name, username, email, password, favourite genre**, checks the username against Supabase, creates the Clerk account (name → `firstName`/`lastName`, Yoru fields → `unsafeMetadata`), then verifies the email by code. |
| First visit after sign-up | `/welcome` creates the Supabase profile from the sign-up details and continues to where the user was going. Google sign-ups, or a username taken in the meantime, see a short form instead. |
| Protected page while signed out | Redirect to `/sign-in?redirect_url=…`, which renders the same forms full-page and returns the user afterwards (same-origin URLs only). |
| Google | `signIn.sso` / `signUp.sso` → `/sso-callback` (`AuthenticateWithRedirectCallback`) → `/welcome?next=…`. |

The forms use Clerk's v7 custom-flow hooks (`useSignIn`, `useSignUp`), not Clerk's prebuilt components, so they keep the design's look.

## Route protection

`src/proxy.ts` stays a bare `clerkMiddleware()`. Each protected page calls `requireProfile(returnTo)` (`features/authentication/profile/profile.ts`) inside its `<Suspense>` boundary:

1. `auth.protect()` sends signed-out visitors to sign-in.
2. A signed-in user without a profile goes to `/welcome`.

| Protected | Public |
| --- | --- |
| `/watchlist`, `/friends`, `/profile/[id]`, `/account`, `/welcome` | `/`, `/series`, `/movies`, `/search`, `/anime/[id]`, `/watch/[id]/[episode]`, `/design`, `/sign-in`, `/sign-up` |

Because the check runs after streaming starts, a protected URL returns HTTP 200 containing a redirect, not a 307. No protected data is rendered before the redirect.

Server actions check auth themselves (`auth()` / `auth.protect()`); they never rely on the page being protected.

## Data written to Supabase

| What | Where | How |
| --- | --- | --- |
| Profile (name, username, favourite genre) | `profiles` | `/welcome`, as the user (RLS) |
| Status line on your profile | `profiles.status` | `updateStatusAction` |
| Watchlist | `library_entries` (status `planned`) | `toggleWatchlist`: re-fetches the title from AniList, caches it in `anime` with the service role, inserts the entry as the user |

Still browser-only sample data: friends, activity feed, viewing stats and achievements on the profile page (labelled in the UI).

## Clerk instance settings this relies on

- Email address required and verified by email code; password required (minimum 15 characters, which is the instance setting, mirrored in `features/authentication/sign-in/sign-up-form.tsx`).
- First and last name enabled, optional (enabled for this feature through the Clerk MCP).
- Google OAuth enabled.
- Session token carries `role: authenticated` (from Clerk's Supabase integration).
