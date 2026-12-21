# Q!? Architecture Blueprint

**Q!?** is an offline-first Philippine QR PH vault and payment staging utility built with Expo, React Native, and TypeScript.

## Architectural Pattern

- **Pattern:** Feature-based **Pure Core, Thin UI** (React hooks act as ViewModels separating UI components from storage and device services).
- **Maintainable Boundaries:** Keep pure business logic, parsers, normalizers, selectors, and types in small single-responsibility modules with zero React or Expo dependencies.

## One-Way Dependency Rule

Dependencies flow strictly in one direction:

- **Screens & Components** (`src/app/`, `src/features/*/components/`) -> **Feature Hooks** (`src/features/*/hooks/`)
- **Feature Hooks** (`src/features/*/hooks/`) -> **Pure Core** (`src/lib/`, `src/types/`) + **Database** (`src/db/`) + **Device Services** (`src/services/`)
- **Pure Core** (`src/lib/`, `src/types/`) has **ZERO** imports from React, React Native, Expo, Drizzle, `src/db/*`, `src/services/*`, `src/features/*`, or `src/app/*`.
- **Screens & Components** (`src/app/`, `src/features/*/components/`) have **ZERO** imports from Drizzle, SQLite, MediaLibrary, Brightness, IntentLauncher, `src/db/*`, or `src/services/*`.

These boundaries are enforced statically in `eslint.config.js` via `no-restricted-imports`.

## Naming Conventions

- **Screens & Components:** `PascalCase.tsx` (thin presentational components and route screens).
- **Feature Hooks:** `use<FeatureOrFlow>.ts` inside `src/features/<feature>/hooks/`, returning `{ state, derived, actions }`.
- **Pure Logic & Types:** `camelCase.ts` inside `src/lib/` and `src/types/`, one responsibility per file.
- **Database Repositories:** `<entity>Repo.ts` inside `src/db/repositories/`.
- **Device Services:** `camelCase.ts` inside `src/services/` (camera decoding, gallery staging, brightness, app launcher).
- **Imports:** Always use the `@/*` path alias (`./src/*`) for cross-directory imports instead of deep relative paths (`../../`).

## Storage Strategy

- **Local-First Engine:** Guest-first local `expo-sqlite` + Drizzle ORM.
- **Sync-Ready Schema:** Syncable tables include `id` (UUIDv4), nullable `user_id`, `updated_at`, `deleted_at`, and `sync_status` columns to support future Supabase synchronization without schema rewrites.
- **Device-Only Tables:** Ephemeral or hardware-tied tables (such as `staged_assets`) live locally only and never sync.

## Directory Tree

```text
src/
├── app/
│   └── (tabs)/
├── features/
│   ├── receive/
│   │   ├── hooks/
│   │   └── components/
│   ├── vault/
│   │   ├── hooks/
│   │   └── components/
│   └── staging/
│       ├── hooks/
│       └── components/
├── types/
├── lib/
│   ├── banks/
│   ├── emvco/
│   ├── normalize/
│   ├── vault/
│   └── staging/
├── db/
│   └── repositories/
├── services/
└── shared/
    ├── components/
    └── theme/
```
