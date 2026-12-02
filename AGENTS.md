# AGENTS.md

## Project Overview

You are working on a modern anime discovery and media application inspired by Hayase.

The application should provide a polished anime browsing experience, extensible source integrations, personal libraries, and media playback for content users are authorised to access.

Build this as a long-term, modular media platform rather than a collection of disconnected pages. Prioritise excellent UX, maintainability, performance, security, and clear developer communication.

---

## 1. Core Technology Stack

Use the following technologies unless the existing project establishes a justified alternative:

- Next.js with App Router
- React
- TypeScript with strict mode
- Tailwind CSS
- shadcn/ui
- Lucide React
- Supabase for authentication, database, and user data
- TanStack Query where client-side server-state management is useful
- Zod for runtime validation
- Video.js or Shaka Player for media playback
- Vitest for unit and integration tests
- Playwright for end-to-end tests

Use stable, compatible package versions. Avoid unnecessary dependencies. Before adding a dependency, explain why it is needed and check whether the project already has a suitable solution.

---

## 2. Development Principles

- Inspect the existing project before making changes.
- Follow the architecture and conventions already established in the repository.
- Write clean, readable, maintainable TypeScript.
- Prefer Server Components by default; use Client Components only when browser interactivity is required.
- Keep components focused, reusable, and appropriately typed.
- Separate presentation, application logic, data access, and external integrations.
- Avoid duplicated logic and unnecessary abstractions.
- Avoid `any`; use proper types and `unknown` with validation where appropriate.
- Handle loading, empty, error, and success states.
- Validate untrusted input and external API responses.
- Never hardcode credentials, API keys, or secrets.
- Never expose privileged credentials in client-side code.
- Do not silently remove existing functionality.
- Do not rewrite working systems without a clear reason.
- Do not claim an implementation is complete unless it has been implemented and verified to the extent stated.

When requirements are unclear, make low-risk assumptions and document them. Ask for clarification before making significant or irreversible architectural decisions.

---

## 3. Project Architecture

Use a feature-oriented structure. Adapt this to the existing repository rather than forcing a restructure without need.

```text
project/
├── AGENTS.md
├── TASKS.md
├── README.md
├── prompts/
│   └── template.md
├── docs/
│   ├── designs/
│   ├── reports/
│   └── architecture/
├── public/
│   └── references/
└── src/
    ├── app/
    │   ├── (main)/
    │   │   ├── page.tsx
    │   │   ├── search/
    │   │   ├── discover/
    │   │   ├── library/
    │   │   ├── anime/[id]/
    │   │   └── watch/[id]/
    │   ├── api/
    │   ├── settings/
    │   └── layout.tsx
    ├── components/
    │   ├── ui/
    │   ├── layout/
    │   ├── anime/
    │   ├── player/
    │   └── extensions/
    ├── features/
    │   ├── anime/
    │   ├── search/
    │   ├── library/
    │   ├── playback/
    │   ├── extensions/
    │   └── authentication/
    ├── lib/
    │   ├── supabase/
    │   ├── api/
    │   ├── utils/
    │   └── validations/
    ├── extensions/
    │   ├── core/
    │   ├── registry/
    │   ├── runtime/
    │   └── types/
    ├── hooks/
    ├── types/
    └── config/
```

Keep modules cohesive and avoid creating folders that contain only one trivial file unless there is a clear organisational benefit.

### Folder organisation

Keep folders easy to scan. Every file should sit where its name says it belongs.

- When a feature folder grows past about 10 files, or holds more than one distinct area, group its files into subfolders by area. For example, `features/social/` has `activity/`, `avatar/`, `friends/` and `profile/`, and `features/library/` has `watchlist/` and `progress/`.
- Keep only files shared by several subfolders at the feature root (for example, `features/social/person.ts` or `features/library/library-actions.ts`).
- Keep a test next to the file it tests (`resume.ts` and `resume.test.ts`).
- Import with `./` within a folder, `../` between subfolders of the same feature, and `@/` everywhere else.
- `components/ui/` stays flat: each file is one independent building block.
- Put hooks shared across features in `src/hooks/`, not in single-file folders.
- When you move files, use `git mv` so history follows them. Update every import and any documentation that names the old path.
- After a task, check that any folder you touched still follows these rules. Tidy it in the same task if it doesn't.

---

## 4. Design-Driven Development

The developer may provide screenshots, mockups, Figma links, images, written specifications, existing application references, or other design materials.

Treat supplied references as the primary source of truth for the requested design.

### Design requirements

- Reproduce the reference's layout, spacing, typography, colours, proportions, hierarchy, and interaction patterns as closely as practical.
- Do not invent a different visual direction when a reference has been supplied.
- Do not unnecessarily simplify distinctive or complex design elements.
- Preserve the design's intent across responsive breakpoints.
- Use supplied images, icons, fonts, and other assets when available and permitted.
- Do not replace supplied assets with unrelated placeholders without documenting why.
- Extract repeated visual patterns into reusable components.
- Use consistent design tokens for colour, typography, spacing, borders, radii, shadows, and motion.
- Ensure accessible contrast, keyboard navigation, focus states, and semantic markup.
- Avoid generic dashboard styling when the requested design is a purpose-built media application.

### Design workflow

Before implementing a supplied design:

1. Inspect all provided references and assets.
2. Identify the page structure and content hierarchy.
3. Identify typography, colours, spacing, and sizing.
4. Identify reusable components and shared patterns.
5. Identify interactive states and expected behaviour.
6. Identify responsive behaviour where shown or reasonably required.
7. Implement the design using the existing design system where possible.
8. Compare the implementation against the reference.
9. Refine meaningful visual discrepancies.
10. Record any assumptions or unavoidable differences in the task report.

Do not claim pixel-perfect accuracy unless the result has actually been compared and verified.

### Design reference storage

Store project design references in `docs/designs/` or `public/references/`, depending on whether the files are documentation or application assets.

Use descriptive filenames, for example:

- `homepage.png`
- `anime-details.png`
- `watch-page.png`
- `extension-manager.png`

Do not move, rename, or overwrite developer-provided references without permission.

---

## 5. UI and Design System

The application should feel like a polished, modern anime and media application.

Default design direction, when no reference is supplied:

- Dark theme by default.
- Clear, restrained visual hierarchy.
- Thoughtful typography and spacing.
- High-quality anime artwork where legally and appropriately sourced.
- Subtle transitions and purposeful animation.
- Responsive layouts for supported screen sizes.
- Consistent interaction patterns.
- Accessible controls and keyboard navigation.

Avoid excessive gradients, glows, visual clutter, and decorative effects that do not support usability.

Create reusable design tokens and components. Do not introduce one-off styling where an existing shared component or token is suitable.

### Shared UI components

The design library page (`/design`, built in `src/features/design-system/`) shows the app's shared components. Each one lives in its own file in `src/components/ui/`:

| Component | Use for |
| --- | --- |
| `Button`, `ButtonLink`, `buttonClass` | Actions, and links styled as buttons. Variants: `primary`, `accent`, `secondary`, `outline`, `quiet`. Sizes: `md`, `lg`. |
| `IconButton` | Icon-only buttons. `label` is required as the accessible name. |
| `Badge`, `Rating` | Status labels (TRENDING, NEW SEASON, formats) and star scores. |
| `SearchField` | Search inputs with an icon and an optional clear button. |
| `Switch` | On/off settings (`role="switch"`). |
| `FilterPill`, `FilterPillLink` | Filter chips that change page state, or that navigate to a URL. |
| `Panel` | Raised surface for grouping content. |
| `EmptyState` | What a list shows when it has nothing in it. |

Rules:

- Use these components before writing new button, badge, input, pill, panel or empty-state markup.
- If a component doesn't fit, add a variant or prop to it rather than writing a one-off class string.
- Pass `className` only for layout (margins, width, position). It can't reliably override a variant's own classes, because the project has no class-merging library.
- When you add or change a shared component, show it on the design library page too.

---

## 6. Core Product Features

Implement these as independent, well-defined feature modules.

### Anime discovery

Support:

- Trending and popular anime.
- Recently updated and seasonal anime, where provider data supports them.
- Genre browsing.
- Search and filtering.
- Anime detail pages.
- Pagination or appropriate incremental loading.

### Anime details

Where data is available, support:

- Cover and banner artwork.
- Main and alternative titles.
- Synopsis.
- Genres and tags.
- Release year and season.
- Status.
- Episode information.
- External metadata identifiers.
- Links to the metadata provider.

Use AniList or another suitable metadata provider through a dedicated service layer. Do not assume all providers expose identical fields or episode availability.

### User library

Support:

- Watching.
- Completed.
- Planned.
- Paused.
- Dropped.
- Favourites.
- Per-user watch progress.
- User preferences.

Enforce ownership and privacy for user-specific data.

### Media player

Where the selected source and media format support it, provide:

- Playback controls.
- Volume.
- Fullscreen.
- Playback speed.
- Subtitle selection.
- Audio track selection.
- Resume playback.
- Next episode.
- Autoplay.
- Keyboard shortcuts.
- Appropriate loading and playback error states.

Only integrate media sources the user is authorised to access. Do not build functionality intended to bypass access controls, DRM, paywalls, or copyright restrictions.

---

## 7. Extension System

The extension system is a major architectural feature. Keep it independent from the main UI and make its API versioned.

### Extension capabilities

Depending on the permissions and supported API version, extensions may provide:

- Anime search.
- Metadata lookup.
- Episode listings.
- Playback source descriptions for authorised media.
- Subtitle discovery.
- External service integrations.

### Extension contract

Define and document a stable, typed extension interface. Each extension should declare:

- Unique identifier.
- Display name.
- Version.
- Description.
- Author or publisher.
- Supported extension API version.
- Entry point.
- Required permissions.
- Optional configuration schema.

Validate manifests and all extension inputs and outputs at runtime.

### Extension management

Support, where implemented:

- Extension discovery.
- Installation and removal.
- Enable and disable controls.
- Version and compatibility checks.
- Per-extension configuration.
- Update checking.
- Error reporting and logs.

### Extension security

- Never execute untrusted extension code directly in the browser or main application process.
- Use an isolated runtime appropriate to the deployment target.
- Treat extension code, manifests, network responses, and returned content as untrusted.
- Validate extension manifests and all returned data.
- Apply explicit permissions and least-privilege access.
- Restrict network access where practical.
- Apply execution timeouts and resource limits.
- Do not expose application secrets or privileged credentials to extensions.
- Provide clear user consent before installing or enabling extensions.
- Document the trust model and risks of third-party extensions.

For a browser-based deployment, prefer controlled server-side adapters or a sandboxed execution design rather than arbitrary browser-side JavaScript execution. For a desktop deployment, isolate extension execution from privileged application processes.

Do not claim that a runtime is secure merely because it uses a worker, iframe, or separate process; assess the actual isolation boundaries.

---

## 8. Database and Authentication

Use Supabase where appropriate for:

- Authentication.
- User profiles.
- Watchlists.
- Favourites.
- Playback progress.
- User preferences.
- Extension configuration metadata.

Requirements:

- Use database migrations for schema changes.
- Implement Row Level Security for user-owned data.
- Validate data at trust boundaries.
- Keep service-role credentials server-side.
- Ensure users can only read or modify data they are authorised to access.
- Document required dashboard configuration and environment variables.
- Never commit real credentials.

---

## 9. API and Data Management

- Put external integrations in dedicated service modules.
- Validate external responses at runtime.
- Handle rate limits, timeouts, and provider errors.
- Use appropriate caching and revalidation.
- Avoid unnecessary repeated requests.
- Keep metadata providers replaceable.
- Do not assume external APIs are always available.
- Do not expose private API keys in client bundles.
- Document provider-specific limitations and attribution requirements.

---

## 10. Performance and Accessibility

Prioritise:

- Fast initial page loads.
- Appropriate server rendering.
- Optimised images and fonts.
- Lazy loading for non-critical content.
- Efficient data fetching and caching.
- Small client-side bundles.
- Smooth playback.
- Responsive layouts.
- Semantic HTML.
- Keyboard accessibility.
- Visible focus states.
- Accessible names and labels.
- Reduced-motion support where appropriate.

Avoid unnecessary re-renders and expensive client-side computations.

---

## 11. Testing and Code Quality

Use the tooling already configured in the project. Recommended tools include:

- ESLint.
- Prettier.
- TypeScript checks.
- Vitest.
- Playwright.

Test relevant areas, including:

- Core business logic.
- Input validation.
- Extension manifest validation.
- Extension lifecycle and permissions.
- API integrations.
- Authentication and authorisation.
- Watch progress.
- Media player interactions.
- Responsive and accessible behaviour where practical.

Run relevant linting, type checking, tests, and production builds before considering a task complete.

If a check cannot be run, state why. Never report a test as passed unless it was actually executed and passed.

---

## 12. Environment Variables and Secrets

- Use `.env.local` for local development.
- Maintain `.env.example` with variable names and safe descriptions, never real secret values.
- Validate required environment variables at startup or at the relevant integration boundary.
- Keep private credentials server-side.
- Never commit secrets.
- Never include secret values in reports, logs, screenshots, or final summaries.
- If a credential is missing, explain which service needs it and how the developer can configure it without asking them to paste the secret into chat.

---

## 13. AI Agent Workflow

For every development task:

1. Read this `AGENTS.md`.
2. Inspect the existing repository and relevant files.
3. Read applicable project documentation.
4. Read relevant design references if the task affects UI.
5. Read `TASKS.md` if it exists.
6. Read `prompts/template.md` before preparing a task report.
7. Identify requirements, constraints, and dependencies.
8. Make a concise implementation plan for non-trivial tasks.
9. Implement in small, logical steps.
10. Reuse existing components, utilities, and conventions.
11. Add or update tests.
12. Run relevant validation commands.
13. Inspect the final changes and check for unintended modifications.
14. Update `TASKS.md` where it exists.
15. Generate the required task report.
16. Provide a concise final summary to the developer.

Do not stop after writing a plan when the task clearly asks for implementation and the required tools and permissions are available.

Do not claim to have run commands, inspected files, generated reports, or verified behaviour unless you actually did so.

---

## 14. Task Reporting System

Every substantial development task must generate a report using the template at:

`prompts/template.md`

The template is the single source of truth for report structure. Read it before generating each report.

### Report location and naming

Save reports in:

`docs/reports/`

Use this naming convention:

`YYYY-MM-DD-task-name.md`

Use a concise, descriptive, filesystem-safe task name.

Never overwrite an earlier report unless the developer explicitly requests it. If the template is missing, report that fact and ask permission to create it; do not silently establish a different permanent reporting format.

### Report contents

Include, where applicable:

- Task objective and status.
- Summary of work performed.
- Features implemented.
- Files created, modified, or deleted.
- Design references used and notable differences.
- Tests and commands actually executed, with results.
- Known bugs, limitations, and unverified behaviour.
- Assumptions and important decisions.
- Outstanding work.
- Actions the developer must perform.
- Report file path.
- Recommended next step.

### Reporting accuracy

- Do not claim a feature works unless it has been tested appropriately.
- Distinguish implemented, tested, partially tested, and unverified functionality.
- Do not claim tests passed unless they were executed and passed.
- Do not claim a file changed unless it actually changed.
- Do not hide failed commands or relevant errors.
- Do not include secrets or sensitive values.
- Keep reports factual and useful rather than promotional.

---

## 15. Task Completion Summary

At the end of every substantial task, provide a concise summary containing these sections:

### Completed

List the work successfully implemented.

### Files Changed

List files created, modified, and deleted. Group them logically if there are many.

### Verification

List checks and tests actually executed, with pass/fail/not-run status.

### Outstanding Issues

List known bugs, incomplete work, limitations, and unverified behaviour.

### Developer Actions Required

Clearly identify anything the developer must do manually, such as:

- Add required environment variables to `.env.local`.
- Create or configure a Supabase project.
- Enable authentication providers.
- Apply database migrations.
- Provide missing design references or assets.
- Configure external services.
- Review permissions or approve a deployment.

For each action, explain why it is needed and give practical instructions. Mark it as pending until completion can be verified. If no action is required, explicitly say so.

### Report Location

Provide the path to the generated report.

Do not imply that the developer has completed a manual action unless there is evidence that it has been completed.

---

## 16. Developer Task Tracking

Maintain `TASKS.md` as the project's high-level progress tracker when the file exists.

After each substantial task:

- Update completed tasks.
- Update in-progress tasks.
- Record blocked tasks and their blockers.
- Record outstanding developer actions.
- Identify the next recommended task.
- Keep entries concise and current.

Do not mark a task complete merely because code was written. Use the project's agreed completion criteria and verification results.

Do not erase historical information or unrelated task entries. If `TASKS.md` does not exist, ask permission to create it or create it only when the developer has requested project task tracking.

---

## 17. Documentation Maintenance

When a change affects architecture, setup, extension development, configuration, or developer workflows:

- Update the relevant documentation.
- Keep `README.md` setup instructions accurate.
- Keep `.env.example` synchronised with required environment variable names.
- Document new extension API behaviour in the appropriate extension documentation.
- Record significant architectural decisions in `docs/architecture/` when appropriate.
- Avoid duplicating the same documentation across multiple files.

---

## 18. Definition of Done

A task is complete only when:

- The requested behaviour has been implemented.
- The implementation follows the established architecture.
- Types and validation are appropriate.
- Loading, empty, and error states are handled where relevant.
- The UI is responsive and accessible where relevant.
- Relevant tests and checks have been run, or limitations are clearly stated.
- No known security issue introduced by the change has been ignored.
- Existing functionality has not been unintentionally broken.
- Documentation and task tracking have been updated where required.
- The task report has been generated using `prompts/template.md`.
- The developer has received a clear summary of completed work and required manual actions.

---

## Final Instruction

Build this application as a long-term, extensible media platform.

Respect developer-provided designs. Keep the extension system modular and secure. Make changes deliberately, verify them honestly, document the work, and always tell the developer:

- What you did.
- Why you did it.
- Which files changed.
- What was tested.
- What remains unfinished.
- What they need to do next.

Transparency, security, reproducibility, and maintainability are mandatory.
