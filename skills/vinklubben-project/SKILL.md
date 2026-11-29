---
name: vinklubben-project
description: Use as the default Vinklubben project router for product decisions, mobile-friendly React and TypeScript implementation, shared trip data, documentation, and verification.
---

# Vinklubben Project Router

This router sets project boundaries and directs work to the smallest useful local skill. Vinklubben is a phone-first trip companion for four wine-club members. Keep confirmed direction separate from proposals and implementation evidence.

## Product authority

Read [design.md](../../docs/WorkingDocs/design.md) for confirmed direction and open decisions. React and TypeScript are intended; Tailwind is optional. Supabase is only a candidate when a concrete shared-data need warrants a backend. Do not infer that any of these are already installed or configured.

## Ownership and evidence

- Inspect the current scaffold before assuming routes, frameworks, packages, folders, data models, tests, or scripts.
- Keep UI, product behavior, and external data access in clear ownership areas when the implementation needs those boundaries.
- Four members should be able to use the experience comfortably from phones. Use accessible touch targets, readable layouts, and clear save/error feedback appropriate to the feature.
- Treat access, identity, shared persistence, editing rights, and offline behavior as open decisions until confirmed. Do not add authentication or a database merely because Supabase is available.
- Separate **Decision** (approved behavior), **Plan** (intended work), and **Implementation evidence** (behavior supported by source or checks actually performed).
- Do not claim a feature or verification based on a design document alone.

## Specialist routing

| Work | Skill | Trigger |
|---|---|---|
| Routine narrow task | `../toolsskills/small-steps/SKILL.md` | Default working style. |
| Product exploration | `../superpowers/brainstorming/SKILL.md` | The user requests options or a material product choice is unresolved. |
| Approved multi-step plan | `../superpowers/executing-plans/SKILL.md` | A written plan is approved for execution. |
| Difficult defect | `../superpowers/systematic-debugging/SKILL.md` | A bug, regression, or failed check needs diagnosis. |
| TypeScript implementation | `../best-practices/js-ts-best-practices/SKILL.md` | The change touches TypeScript behavior or React UI. |
| Architecture review | `../superpowers/improve-codebase-architecture/SKILL.md` | The user requests architecture review or focused cleanup. |
| Approved Supabase work | `../best-practices/supabase-best-practices/SKILL.md` | A concrete backend need has been approved. |
| Documentation maintenance | `../toolsskills/documentation-maintenance/SKILL.md` | Creating, revising, moving, or cleaning project docs. |
| Skill/package conventions | `../toolsskills/writeskills-gram/SKILL.md` | Creating, editing, or verifying skills. |
| Behavior-preserving cleanup | `../toolsskills/code-cleanup/SKILL.md` | The user requests scoped code cleanup or simplification. |

## Documentation and verification

Read only the smallest relevant current context. Keep decisions in `design.md`, verified repository facts in `PROJECT_INFO.md`, and terms in `CONTEXT.md`. Remove stale material when it has no current owner or historical value. Use focused checks that match the change; report only commands actually run. For docs/skill edits, check links, stale references, and `git diff --check` when available.
