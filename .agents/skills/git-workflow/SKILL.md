---
name: git-workflow
description: >-
  Branching and Conventional Commits workflow for version control. Use this
  skill when creating branches, writing commit messages, or preparing changes
  for git push or pull requests.
---

# Git Workflow

Follow these conventions when branching and committing changes.

## Branching

- Create a short-lived branch per feature, fix, refactor, or chore: `feat/<scope>`, `fix/<scope>`, `refactor/<scope>`, or `chore/<scope>`.
- Keep `main` always passing typecheck, lint, and tests.

## Commits

- Use Conventional Commits: `<type>: <concise imperative summary>` (e.g. `feat: add EMVCo CRC validator`, `fix: handle missing recipient name`).
- Do not include `(scope)` parentheses in commit subjects (write `feat: ...`, not `feat(contracts): ...`).
- Keep commits atomic—one logical change per commit.
- Never force-push `main` or rewrite shared history without explicit approval.
