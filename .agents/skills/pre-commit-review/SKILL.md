---
name: pre-commit-review
description: >-
  Pre-commit self-review checklist for architecture boundaries, path aliases,
  code duplication, diff hygiene, and contract-first discipline. Use this skill
  before committing changes or handing completed work back to the user.
---

# Pre-Commit Self-Review

Run this quick checklist before committing or handing work back.

## Checklist

- **Architecture boundaries:** Layering and dependency rules in `ARCHITECTURE.md` are respected.
- **Imports & aliases:** Cross-directory imports use the project's path alias instead of deep relative paths.
- **No duplication:** Shared contracts and pure logic live in one place rather than being copied across files.
- **Clean diff:** No leftover `.gitkeep` files in populated folders, dead imports, debug logs, or unrelated edits.
- **Contracts first:** Shared types and interfaces are updated before or alongside implementation changes.
