---
name: documentation-maintenance
description: Use when creating, revising, moving, or reviewing Vinklubben project documentation and documentation claims.
---

# Documentation Maintenance

Read [AGENTS.md](../../../AGENTS.md) and the [documentation workflow](../../../docs/WorkingDocs/documentation-workflow.md) before changing project docs. Use the workflow's ownership table to choose the page that owns each fact.

Keep the boundaries explicit:
- Product decisions and unresolved choices belong in design.md.
- Current implementation, access model, repository map, and commands belong in PROJECT_INFO.md; verify these against source, package files, and SQL.
- Stable terms belong in CONTEXT.md.
- Plans and dated trip or personal reference notes are not product decisions or current application behavior.
- versionlog.md records only meaningful committed work, based on reviewed diffs. Never infer behavior from a commit subject or log uncommitted work.

Edit the owner page and link to it elsewhere instead of copying its content. Mark whether a statement is a decision, an open question, a plan, or source-backed behavior. Do not treat another project's documents as Vinklubben authority.

For documentation-only work, read the changed pages, check changed local links and stale references, and run git diff --check when available. Do not run an application test or build for a docs-only change unless the task specifically requires it. Report only checks actually performed.