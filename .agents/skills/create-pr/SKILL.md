---
name: create-pr
description: >-
  Guides preparing and opening a Pull Request with an industry-standard title,
  structured description, verification summary, and safety checks. Use this
  skill when the user asks to create, draft, or prepare a PR.
---

# Create Pull Request

Follow this procedure whenever preparing or opening a Pull Request.

## Steps

1. **Inspect branch and history:**
   - Check the current branch (`git branch --show-current`) and working tree (`git status --short`).
   - Never open a PR directly from `main` to `main`; confirm a feature/fix/chore branch is checked out.
   - Note any uncommitted or untracked files so the user knows what will and will not be included.
   - Review all commits and changed files against the base branch (`git log main..HEAD --oneline` and `git diff --stat main...HEAD`).

2. **Verify readiness:**
   - Confirm the project's typecheck, lint, and relevant tests pass before opening the PR.
   - Confirm the branch is pushed to `origin` (`git push -u origin <branch>`). Ask before pushing if the user only asked for a draft.

3. **Draft an industry-standard PR title and body:**
   - **Title:** Conventional Commits format (`<type>: <concise imperative summary>`, max 72 chars, e.g. `feat: implement pure domain layer`).
   - **Body template:**

```markdown
## Summary
Brief 1–2 sentence overview of **what** this PR changes and **why**.

## Changes
- **<Area / Layer>:** Concise bullet of key changes and files/modules added or updated.
- **<Area / Layer>:** ...

## Verification
- `<typecheck command>` — Passed (0 errors)
- `<lint command>` — Passed (0 errors)
- `<test command>` — Passed (<N> tests / manual check notes)

## Notes / Follow-ups (optional)
- Breaking changes, required env/config steps, or deferred follow-ups (omit section if none).

## Checklist
- [x] Architecture boundaries and project conventions followed
- [x] Static checks (typecheck & lint) pass
- [x] No secrets, debug logs, or unrelated changes included
```

4. **Include a Merge Commit Message & Description:**
   - Always provide a ready-to-paste **Merge commit title** (Conventional Commits format, max 72 chars) and **Merge commit description** (concise bullet summary of the merged changes) alongside the PR title and body.

5. **Create or hand off the PR:**
   - If GitHub CLI (`gh`) is installed and authenticated, offer or run `gh pr create --base main --head <branch> --title "..." --body "..."`.
   - Otherwise, provide the exact push command, GitHub compare URL, and ready-to-paste title and body.

## Guardrails

- Never force-push, rebase shared history, or merge the PR without explicit user approval.
- Never include secrets, tokens, or personal test data in PR descriptions or diffs.
- Base the summary strictly on the actual `git log` and `git diff`—do not invent tests or changes that were not run.
