---
name: writing-plans
description: Use when an approved Vinklubben goal needs a written multi-step implementation plan before code changes.
---

# Writing Plans

Write a concrete plan only when work is large, risky, cross-cutting, or the user explicitly requests one. Routine work follows the project router's small-steps workflow.

## Before writing

1. Read repository instructions, the approved goal, relevant design context, and affected source that exists.
2. Follow confirmed product direction and the actual scaffold. Do not assume a router, styling library, database, authentication, or hosting provider.
3. List only verified existing files and necessary new files. Do not invent scripts, schemas, or test frameworks.

## Plan shape

Include goal, scope, constraints, architecture, files, and focused verification. Each ordered task names its file targets, behavior, ownership boundary, and any durable documentation update. Include commands only when confirmed in project configuration. Do not add commits, branches, PRs, worktrees, agents, migrations, or cloud steps unless approved.

Present the plan in conversation by default. Save it only when requested. Review it for missing requirements, ambiguity, stack conflicts, and unowned data behavior before presenting.
