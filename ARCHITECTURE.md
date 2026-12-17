# Q!? Architecture Blueprint

**Q!?** is an offline-first Philippine QR PH vault and payment staging utility built with Expo, React Native, and TypeScript.

## Architectural Pattern

- **Pattern:** Industry-standard **MVVM + Pure Core, Thin UI**.
- **Maintainable Boundaries (Pure Core, Thin UI):** Separate pure business logic, parsers, normalizers, reducers, and comparators into small single-responsibility units with zero UI dependencies. Refactor duplicated or hard-to-maintain boundaries into one shared contract instead of patching copies across files.

## One-Way Dependency Rule

Dependencies flow strictly in one direction:

- **View** (`src/app/`, `src/features/*/views/`) -> **ViewModel** (`src/features/*/viewmodels/`)
- **ViewModel** (`src/features/*/viewmodels/`) -> **Domain** (`src/domain/`) and **Infrastructure** (`src/infrastructure/`)
- **Domain** (`src/domain/`) has **ZERO** imports from React, React Native, Expo, Drizzle, Infrastructure, Features, or App.
- **View** (`src/app/`, `src/features/*/views/`) has **ZERO** imports from Drizzle, SQLite, MediaLibrary, Brightness, IntentLauncher, or `src/infrastructure/*`.

These boundaries are enforced statically in `eslint.config.js` via `no-restricted-imports`.

## Naming Conventions

- **Views:** `PascalCase.tsx` (thin presentational components and route screens).
- **ViewModels:** `use<ScreenOrFlow>ViewModel.ts`, returning `{ state, derived, actions }`.
- **Domain modules:** `camelCase.ts`, one responsibility per file (pure functions, contracts, parsers, normalizers, reducers, comparators).
- **Repositories:** `<entity>Repo.ts` inside `src/infrastructure/storage/repositories/`.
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
│   │   ├── viewmodels/
│   │   └── views/
│   ├── vault/
│   │   ├── viewmodels/
│   │   └── views/
│   └── staging/
│       ├── viewmodels/
│       └── views/
├── domain/
│   ├── contracts/
│   ├── banks/
│   ├── emvco/
│   ├── normalize/
│   ├── vault/
│   └── staging/
├── infrastructure/
│   ├── storage/
│   │   └── repositories/
│   └── device/
└── shared/
    ├── components/
    └── theme/
```
