# Documentation Workflow

Keep each project fact in one authoritative place. Link to its owner elsewhere instead of duplicating it.

## Document ownership

| Document | Owns |
|---|---|
| [readme.md](../../readme.md) | Project introduction, navigation, and verified basic setup. |
| [AGENTS.md](../../AGENTS.md) | Project rules and skill routing; it enforces product decisions without duplicating their full rationale. |
| [CLAUDE.md](../../CLAUDE.md) | Entry point directing agents to `AGENTS.md`. |
| [CONTEXT.md](CONTEXT.md) | Agreed project terms only. |
| [design.md](design.md) | Confirmed product direction and open product decisions. |
| [PROJECT_INFO.md](PROJECT_INFO.md) | Current repository inventory and verified commands; not a test log. |
| [versionlog.md](versionlog.md) | Meaningful reviewed project history, when entries are warranted. |
| [cleanup-review-prompt.md](cleanup-review-prompt.md) | Reusable prompt for scoped cleanup work. |

The [Vinklubben project router](../../skills/vinklubben-project/SKILL.md) routes work and records project conventions. Product decisions belong in `design.md`; implementation status belongs in `PROJECT_INFO.md` or a focused, source-backed document when needed.

## Update process

1. Identify the fact type and read its owner plus the smallest relevant source.
2. Separate confirmed decisions, open questions, plans, and implemented behavior.
3. Update only the owning page; link to it elsewhere when navigation needs it.
4. Keep current inventory separate from one-time verification results. Date historical evidence and retain it only when useful.
5. Remove stale material that has no current owner or historical value; keep useful research and plans clearly historical.
6. Check implementation claims against source. Check changed links, terminology, stale references, and `git diff --check` when available.
