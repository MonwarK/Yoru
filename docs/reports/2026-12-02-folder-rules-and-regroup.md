# Folder organisation rules, shared UI rule, and regrouping

Status: done (type-checked, linted, tested, built; no behaviour change intended)

## Goal

AGENTS.md tells future work to use the shared UI components and to keep folders tidy, and the folders that had grown messy now follow that rule.

## Decisions

- **AGENTS.md §3, new "Folder organisation" section:**
  - Group a feature folder into subfolders by area once it passes about 10 files or covers more than one area. Shared files stay at the feature root.
  - Tests sit next to the file they test.
  - Imports use `./` within a folder, `../` between subfolders of a feature, and `@/` everywhere else.
  - `components/ui/` stays flat, and shared hooks go in `src/hooks/`.
  - Move files with `git mv`, and update the imports and docs that name them.
  - At the end of a task, check that any folder you touched still follows these rules.
- **AGENTS.md §5, new "Shared UI components" section:** a table of the `src/components/ui/` components, and rules: use them first, extend them with variants instead of one-off classes, pass `className` for layout only, and show new components on `/design`.
- **The threshold is "about 10 files".** It started at 8, but `features/anime` (9 files, all parts of the detail page) reads fine as it is, and grouping it would only create a 2-file subfolder.
- **Regrouped** `features/library` (12 loose files) and `features/authentication` (12 loose files). Both mixed two areas.
- **Moved** `lib/storage/use-local-store.ts` to `hooks/`, which removes a single-file folder. **It isn't imported anywhere.** It was kept rather than deleted, pending the developer's decision.
- **Not regrouped:** `components/ui` (independent building blocks, flat by rule) and folders of 9 files or fewer covering a single area.

## Layout after

```
features/library/         library-actions.ts, library-server.ts, anime-rows.ts
  watchlist/              use-watchlist.tsx, watchlist-toggle.tsx, watchlist-view.tsx
  progress/               mark-watched-button.tsx, next-episode-link.tsx, resume-button.tsx, resume.ts, resume.test.ts, use-advance-episode.ts
features/authentication/
  sign-in/                auth-page.tsx, auth-ui.tsx, sign-in-dialog.tsx, sign-in-form.tsx, sign-up-form.tsx, sign-out-button.tsx
  profile/                profile.ts, profile-actions.ts, profile-fields.ts, profile-fields.test.ts, welcome-form.tsx, account-view.tsx
hooks/                    use-is-client.ts, use-local-store.ts
```

## Steps

### 1. Rules

- Modified `AGENTS.md` (§3 and §5).
- Updated `docs/reports/2026-12-02-shared-ui-components.md` to record that the suggested §5 rule was applied.

### 2. Regroup

- Moved 22 files with `git mv` and rewrote imports in 27 files with a script that maps old paths to new ones (kept in the session scratchpad, not the repo).
- Updated paths in `docs/architecture/authentication.md` (`profile/profile.ts`, `sign-in/sign-up-form.tsx`).

## Verification

- `npx tsc --noEmit`: passed
- `npx eslint src`: passed
- `npx vitest run`: 46/46 passed (tests moved with their files)
- `npx next build`: passed
- Not run: a browser check. Nothing user-facing should differ.

## AGENTS.md updates

§3 "Folder organisation" and §5 "Shared UI components" were added, as described above.
