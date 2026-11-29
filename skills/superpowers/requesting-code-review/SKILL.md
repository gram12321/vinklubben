---
name: requesting-code-review
description: Use when the user explicitly requests review of a Vinklubben change, feature, branch, pull request, or implementation plan.
---

# Requesting Code Review

Review actual changes against current requirements and evidence. This is an explicit quality workflow, not a mandatory agent or merge gate.

## Workflow

1. Establish the review target and inspect its actual diff and changed files.
2. Read the relevant product requirements and current implementation.
3. Check user-visible behavior, ownership boundaries, mobile usability, data handling, focused verification, and documentation claims.
4. Categorize findings as **Critical**, **Important**, or **Minor**. Every finding needs a file reference, evidence, impact, and practical correction.
5. State verification gaps separately from defects.

## Constraints

- Do not modify code, commit, push, open a pull request, or delegate unless separately asked.
- Distinguish approved decisions, plans, and evidence from current source and checks.
- Do not infer defects from unrelated project material.
- Parallel review is allowed only when the user explicitly requests delegation and scopes do not overlap.

Use `code-reviewer.md` as the review-output template.
