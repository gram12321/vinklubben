# Documentation Workflow

Keep each project fact in one authoritative place. This workflow assigns the boundaries between product decisions, source-backed facts, vocabulary, trip references, and committed history.

## Document ownership

| Document | Owns | Update when |
|---|---|---|
| [readme.md](../../readme.md) | Short project introduction, verified basic setup, and navigation to the right source. | Purpose, basic setup, or entry points change. |
| [AGENTS.md](../../AGENTS.md) | Canonical project rules, safety boundaries, and default workflow. | Repository rules or project direction change. Keep concise and link to the detailed owner. |
| [CLAUDE.md](../../CLAUDE.md) | Agent-specific entry point to AGENTS.md. | The canonical entry point changes. |
| [Vinklubben project router](../../skills/vinklubben-project/SKILL.md) | Skill routing and a concise project-specific boundary summary. | Skills, task routing, or the project model changes. Keep aligned with AGENTS.md. |
| [documentation-maintenance skill](../../skills/toolsskills/documentation-maintenance/SKILL.md) | How agents perform docs work and follow this ownership map. | The documentation workflow or its checks change. |
| [design.md](design.md) | Confirmed product direction and open product choices. It does not claim that every described feature is implemented. | A decision is confirmed, changed, or explicitly left open. |
| [PROJECT_INFO.md](PROJECT_INFO.md) | Current repository inventory, implemented behavior, data/access model, and available commands. Not a test log. | Source, SQL, package scripts, module ownership, or actual implementation status changes. |
| [CONTEXT.md](CONTEXT.md) | Stable project and domain terms. | A term or naming decision changes. Do not put product policy or current implementation status here. |
| [versionlog.md](versionlog.md) | Meaningful historical changes that exist in committed Git history. | A user requests history maintenance or a release workflow calls for a reviewed entry after commits exist. |
| [cleanup-review-prompt.md](cleanup-review-prompt.md) | Reusable prompt for a scoped cleanup review. | The prompt no longer reflects current ownership or review boundaries. |
| [Vinklub_Aarhus_4-6_december_2026.md](../Vinklub_Aarhus_4-6_december_2026.md) | Dated planning snapshot for the Aarhus trip, including the source and status of arrangements at the time it was written. It is not the app's live itinerary. | The trip plan is deliberately reconciled with current external arrangements. Preserve dates and uncertainty. |
| [Personlig_vinprofil.md](../Personlig_vinprofil.md) | Personal wine background and preference reference, with its source and uncertainty notes. It is not a product specification or independent fact-check. | The person requests a change or a relevant preference is explicitly confirmed. |
| [supabase/](../../supabase/) | Owns database bootstrap, the one-time person/group migration, incremental SQL, Storage setup, and ordered migrations. A checked-in SQL file does not establish what is installed remotely. | The data contract or setup workflow changes. Read the relevant SQL and check a target project's migration history before applying changes. |
| [src/](../../src/) | Implemented application behavior, types, and formulas. Source code is the authority for exact runtime behavior. | Behavior changes. Update PROJECT_INFO only when its summary needs to change. |

The dated itinerary and personal wine profile are useful project inputs, but neither establishes app behavior or product approval. The docs/WorkingDocs directory contains the project workflow and status documents; each focused document must still follow the owner named above.

## Status and source rules

1. Identify the fact type and read its owner plus the smallest relevant source.
2. Label statements correctly: a **Decision** is confirmed product direction; an **Open choice** is not decided; a **Plan** is proposed future work; **Implemented** behavior must be supported by current source, SQL, or a check that was actually run.
3. Keep implementation details, field lists, and exact formulas in source code or SQL. Summarize them in PROJECT_INFO only when useful, and link to the implementation.
4. A plan, an old design note, a commit title, or another repository's document is not proof of current Vinklubben behavior or approval.
5. Keep trip facts time-bound. Recheck dates, bookings, and external arrangements before acting on them.
6. Remove stale material that has no current owner or historical value. Keep useful personal, research, and completed-work records clearly scoped rather than treating them as current instructions.
7. Update the owning page only. Add links from README or other pages when navigation needs them; do not duplicate large explanations.

## Version history

Follow the specific evidence and entry rules in [versionlog.md](versionlog.md). Do not add routine version-log entries for uncommitted changes or infer behavior from commit subjects.

## Documentation review

After a documentation change, read the changed pages, check their local links and terminology, search for stale claims, and run git diff --check when available. For docs-only work, do not run the app, build, or feature tests unless specifically requested or needed to support a claim. Report only checks actually performed.
