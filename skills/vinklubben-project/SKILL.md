---
name: vinklubben-project
description: Use as the default Vinklubben project router for product decisions, mobile-friendly React and TypeScript work, shared trip data, documentation, and verification.
---

# Vinklubben Project Router

This router sets project boundaries and directs work to the smallest useful local skill. Keep confirmed direction separate from open choices and implementation evidence.

## Product and implementation authority

Read [design.md](../../docs/WorkingDocs/design.md) for confirmed product direction and unresolved choices. Read [PROJECT_INFO.md](../../docs/WorkingDocs/PROJECT_INFO.md) for current repository, persistence, access, and command facts. React, TypeScript, Vite, and Supabase are already in use; inspect the current package, source, and SQL before making claims about behavior.

Vinklubben is the app name, intended for public use. People can create a person and group or join a listed group; the original group is named Vinklubben LKGS. The current app has no login or access control and shares trip records through Supabase with anonymous public read/write access. Member and group selection are not authentication. Do not introduce accounts, access controls, offline synchronization, or another external service by assumption.

## Ownership and evidence

- Check source before assuming routes, frameworks, packages, folders, data models, tests, or scripts.
- Keep UI, product behavior, and external data access in clear ownership areas when the implementation warrants it.
- People in any group should be able to use the experience comfortably from phones. Use accessible touch targets, readable layouts, and clear save/error feedback appropriate to the feature.
- Separate a confirmed decision, an open question, an approved plan, and implementation evidence. Code behavior does not by itself establish that a product rule is final.
- Do not claim a feature or verification based on a design document alone.

## Specialist routing

| Work | Skill | Trigger |
|---|---|---|
| Routine narrow task | ../toolsskills/small-steps/SKILL.md | Default working style. |
| Product exploration | ../superpowers/brainstorming/SKILL.md | The user requests options or a material product choice is unresolved. |
| Approved multi-step plan | ../superpowers/executing-plans/SKILL.md | A written plan is approved for execution. |
| Difficult defect | ../superpowers/systematic-debugging/SKILL.md | A bug, regression, or failed check needs diagnosis. |
| TypeScript implementation | ../best-practices/js-ts-best-practices/SKILL.md | The change touches TypeScript behavior or React UI. |
| Architecture review | ../superpowers/improve-codebase-architecture/SKILL.md | The user requests architecture review or focused cleanup. |
| Approved Supabase work | ../best-practices/supabase-best-practices/SKILL.md | The task changes the existing Supabase integration or policy. |
| Documentation maintenance | ../toolsskills/documentation-maintenance/SKILL.md | Creating, revising, moving, or cleaning project docs. |
| Skill/package conventions | ../toolsskills/writeskills-gram/SKILL.md | Creating, editing, or verifying skills. |
| Behavior-preserving cleanup | ../toolsskills/code-cleanup/SKILL.md | The user requests scoped code cleanup or simplification. |

## Documentation and verification

Follow [the documentation workflow](../../docs/WorkingDocs/documentation-workflow.md): decisions belong in design.md, current source-backed facts in PROJECT_INFO.md, terms in CONTEXT.md, and meaningful committed history in versionlog.md. Keep a single owner for each fact and link to it rather than duplicating it. For docs or skill edits, check local links, stale references, and git diff --check when available. Run only focused checks and report exactly what ran.
