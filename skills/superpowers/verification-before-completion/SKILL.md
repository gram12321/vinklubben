---
name: verification-before-completion
description: Use before reporting a Vinklubben implementation, documentation, or repository task complete when fresh evidence is needed.
---

# Verification Before Completion

Match completion claims to fresh evidence. Choose the smallest useful check and never claim a check that did not run.

| Change | Evidence |
|---|---|
| Documentation only | Check changed links and terminology; run `git diff --check` when a Git checkout exists. |
| TypeScript behavior | Focused tests or typecheck, if configured and relevant. |
| React UI | Inspect the affected flow at phone-sized and desktop-sized viewports when available. |
| Data access or persistence | Exercise the relevant success, failure, and access boundaries using configured tools. |
| Configuration or deployment | Run the exact relevant command after confirming it exists. |

## Workflow

1. State what changed and the behavior it could affect.
2. Run a focused check that exists, or explain why it is unavailable.
3. Read the full result and report pass, fail, or gap accurately.

Do not assume a package manager, test runner, typecheck script, build command, or app scaffold exists. Do not run broad checks, launch a server, build, commit, push, or publish unless authorized. Do not report completion as verified when required evidence is unavailable; state the gap.
