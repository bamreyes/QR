---
name: error-recovery
description: >-
  Guides systematic debugging and recovery whenever a build, typecheck, lint,
  test, or runtime error occurs. Use this skill whenever any command, build,
  static check, or test fails.
---

# Error Recovery

Follow this procedure whenever a build, typecheck, lint, test, or runtime error occurs.

## Steps

1. **Reproduce and read first:** Reproduce the failure and read the full error output and stack trace before editing any files.
2. **Fix the root cause:** Diagnose the underlying cause and fix the contract, configuration, or logic—not just the surface symptom.
3. **One targeted fix at a time:** Make a single, minimal edit aimed at the identified root cause.
4. **Verify incrementally:** Re-run only the failing command first; once it passes, run the project's full verification suite (typecheck, lint, and tests).

## Guardrails

- **Never silence errors** using `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, or by deleting or weakening tests unless the user explicitly asks for it.
- **2-attempt loop limit:** After 2 failed attempts at the same root cause, stop immediately. Summarize what was tried, what failed (including key error output), and ask the user for direction.
