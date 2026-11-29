# Vinklubben Agent Instructions

This is the canonical project authority for the Vinklubben trip site.

## Agent workflow

Start repository work with [the Vinklubben project router](skills/vinklubben-project/SKILL.md). Use [small-steps](skills/toolsskills/small-steps/SKILL.md) by default; choose a specialist skill only when the task clearly calls for it.

## Lightweight AI check

Start user-facing repository work with one concise line:

`AI check: <1-5> — <brief reason>`

Use the number to communicate scope and uncertainty, not confidence or effort. Follow with a concise plan, expected skills/tools, and whether this is research/design without edits or work requiring current project context.

## Project direction

- Vinklubben is a mobile-friendly site for four club members to use during a shared trip.
- The intended experience includes sharing wine experiences and tastings, viewing the trip plan/agenda, and guessing wine prices. Treat these as goals, not implemented features.
- The intended stack is React and TypeScript. Tailwind CSS is optional. Supabase is a possible database if a concrete need is established; it is not yet an approved or implemented dependency.
- Keep phone use central while ensuring shared trip information works for all four members. Product decisions such as access, identity, persistence, editing rights, and offline behavior remain open until confirmed.
- Do not add accounts, access controls, a database, deployment, or other external services by assumption. Ask when a concrete choice materially affects user data or access; otherwise proceed with reversible local work.
- Keep UI, domain behavior, and external data access separated when the implementation warrants it. Do not invent architecture before inspecting the actual scaffold.
- Never commit, merge, push, publish, or deploy without a direct human request. Do not launch a development server or run broad verification unless explicitly requested or clearly required. Prefer focused checks and report only checks actually run.

## Documentation

Read the smallest relevant context from [readme.md](readme.md) and [docs/WorkingDocs/](docs/WorkingDocs/). The [documentation workflow](docs/WorkingDocs/documentation-workflow.md) assigns fact ownership. Distinguish approved decisions, open questions, plans, and implementation evidence.
