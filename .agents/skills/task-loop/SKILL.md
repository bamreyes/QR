---
name: task-loop
description: >-
  Standard execution loop for coding, scaffolding, and refactoring tasks. Use
  this skill on standard implementation or refactoring requests to plan
  concisely, keep changes minimal, verify thoroughly, and report clearly.
---

# Task Loop

Follow this loop for standard coding, scaffolding, or refactoring tasks.

## Steps

1. **Read before editing:** Inspect relevant files, existing conventions, and project constraints before changing anything.
2. **Share a brief plan:** State a concise 3–5 bullet plan covering files to touch and the approach. Pause for confirmation only if the task is ambiguous, destructive, or adds a new dependency.
3. **Make the smallest needed change:** Implement only what solves the request—avoid speculative features or unrelated refactors.
4. **Verify:** Run the project's lint, typecheck, and relevant tests, and confirm they pass.
5. **Report:** Summarize exact files created or modified, verification pass/fail status, and any manual follow-up needed.
