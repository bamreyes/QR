---
name: testing-and-verification
description: >-
  Definition of Done checklist covering static checks, pure-core unit tests,
  regression runs, and runtime smoke checks. Use this skill before declaring
  any implementation or bugfix task complete.
---

# Testing & Verification

Every task must meet this Definition of Done before being declared complete.

## Steps

1. **Static checks:** Run the project's typecheck and lint commands and confirm zero errors.
2. **Pure core tests:** Add or update unit tests for pure business logic, parsers, validators, normalizers, and reducers (happy path + edge cases).
3. **Regression check:** Run affected tests (or the full suite when changes touch shared contracts or config).
4. **Runtime smoke check:** When modifying UI, navigation, or native/device integrations, verify the change runs cleanly on a target device, simulator, or preview build.
