# Vinklubben Agent Instructions

This is the canonical project authority for the Vinklubben app.

## Agent workflow

Start repository work with the [Vinklubben project router](skills/vinklubben-project/SKILL.md). Use [small-steps](skills/toolsskills/small-steps/SKILL.md) by default; choose a specialist skill when the task clearly calls for it.

## Lightweight AI check

Start user-facing repository work with one concise line:

AI check: <1-5> — <brief reason>

Use the number to communicate scope and uncertainty, not confidence or effort. Follow with a concise plan, expected skills/tools, and whether this is research/design without edits or work requiring current project context.

## Project direction and current model

- Vinklubben is the app name and the app is intended for public use as a phone-first wine and trip companion. People can create a person, create a group, or join a listed group. The original group is named Vinklubben LKGS; do not treat Vinklubben as a fixed group name.
- The app currently has no login or access control. Its shared Supabase data is publicly readable and writable through the public client; person and group selection do not authenticate users or restrict access.
- The current application is a React and TypeScript Vite app. Supabase is already used for shared trip records and profile photos; do not describe it as a future candidate.
- Current shared records use anonymous public read/write access. Choosing a member in the browser is not authentication or an access boundary. Do not add login, private access controls, or another data service by assumption.
- Keep phone use central. Current access, sharing, and offline behavior are documented in [project information](docs/WorkingDocs/PROJECT_INFO.md); product direction and unresolved choices belong in [design](docs/WorkingDocs/design.md).
- Inspect current source and SQL before making implementation claims or changing data behavior. A design statement or trip-planning document does not prove what the app implements.
- Do not expose server-only credentials in browser code or VITE_ variables.

## Language and naming

- Use English for non-user-facing code, including identifiers, filenames, and comments. Use Danish for text shown to users. Name pages and navigation keys after their current purpose; domain terms such as scoring may remain where they describe the underlying calculation.

## Documentation boundaries

Read the [documentation workflow](docs/WorkingDocs/documentation-workflow.md) before broad documentation changes. Put each fact in its owning document and link to it elsewhere. Keep confirmed decisions, open questions, plans, current implementation evidence, vocabulary, and committed history distinct.

## Repository operations

Never commit, merge, push, publish, or deploy without a direct human request. Do not launch a development server or run broad verification unless explicitly requested or clearly required. Prefer focused checks and report only checks actually run.
