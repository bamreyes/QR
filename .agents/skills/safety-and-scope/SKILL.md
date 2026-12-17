---
name: safety-and-scope
description: >-
  Safety and scope guardrails for autonomous edits and shell commands. Use this
  skill before making broad edits, installing packages, changing configuration
  or lock files, or running risky commands.
---

# Safety & Scope

Apply these guardrails before making broad edits, installing packages, changing config files, or running risky commands.

## Rules

- **Protect unrelated files:** Never overwrite, delete, or move files outside the scope of the task.
- **Protect secrets and personal data:** Never commit or hardcode secrets, API keys, tokens, or personal data/fixtures.
- **Confirm risky changes first:** Ask the user before installing new dependencies, modifying lock or shared config files outside task scope, or running destructive shell commands.
- **Keep diffs minimal:** Preserve existing formatting, naming, and codebase conventions without unrelated churn.
