This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Q!? Project Rules (Pure Core, Thin UI)

Read `ARCHITECTURE.md` before creating new files, moving modules, or adding dependencies.

- **Maintainable Boundaries (Pure Core, Thin UI):** Separate pure business logic, parsers, normalizers, selectors, and shared types into small single-responsibility units with zero UI dependencies. Refactor duplicated or hard-to-maintain boundaries into one shared module instead of patching copies across files.
- **One-Way Dependency Rule:**
  - `src/app/` and `src/features/*/components/` (UI) -> `src/features/*/hooks/` (Feature Hooks)
  - Feature Hooks -> `src/lib/` + `src/types/` (Pure Core), `src/db/` (SQLite/Drizzle), and `src/services/` (Device APIs)
  - `src/lib/` and `src/types/` must have ZERO imports from React, React Native, Expo, Drizzle, `src/db/*`, `src/services/*`, `src/features/*`, or `src/app/*`.
  - UI (`src/app/`, `src/features/*/components/`) must have ZERO imports from Drizzle, SQLite, MediaLibrary, Brightness, IntentLauncher, `src/db/*`, or `src/services/*`.
- **Imports:** Always use the `@/*` path alias (`./src/*`) for cross-directory imports instead of deep relative paths (`../../`).
- **Storage:** Guest-first local `expo-sqlite` + Drizzle ORM with sync-ready columns (`id` UUIDv4, nullable `user_id`, `updated_at`, `deleted_at`, `sync_status`) for future Supabase sync.
- **Verification:** Run `npx expo lint` and `npx tsc --noEmit` before finishing any task.

## Auto-Create Missing Skills

Whenever a task requires a repeatable, multi-step workflow or specialized convention that is NOT already covered by an existing skill:

1. **Check first:** Inspect the existing workspace and built-in skills to make sure a matching skill doesn't already exist.
2. **Only create if reusable:** Create a new skill only when the workflow is likely to be reused (e.g., scaffolding a layer, debugging a recurring error class, running a release/test checklist, enforcing a library convention). Do NOT create skills for one-off edits or trivial questions.
3. **Follow the official format:** Read `C:\Users\Bam\.gemini\antigravity\builtin\skills\agy-customizations\SKILL.md` first (if not already read this session) and create the new `SKILL.md` in the exact auto-discovered workspace path with the required YAML frontmatter (`name` and `description`).
4. **Keep it lean and general:**
   - Write clear trigger conditions ("When to use").
   - List concrete, step-by-step instructions and hard guardrails.
   - Do not hardcode temporary file names, secrets, or one-off task details.
5. **Announce and use it:** Briefly tell the user which new skill you created and why, then immediately follow it to complete the current task.
