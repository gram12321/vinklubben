---
name: brainstorming
description: Use when exploring Vinklubben product, interaction, shared-data, or UX options before implementation.
---

# Brainstorming

Explore product decisions with the user before implementation. This is a design workflow, not a gate for routine changes.

## Use when

- The user asks for ideas, alternatives, trade-offs, or a design discussion.
- Shared features, phone interaction, member access, persistence, or scoring are unclear enough that coding would guess at product behavior.

## Do not use when

- The user has asked for a narrow, clear implementation or documentation edit.
- The answer is already established in current project docs or source.

## Workflow

1. Read repository instructions and the smallest relevant current design context.
2. State the decision being explored and constraints: public multi-group use, phone-first design, React and TypeScript with Vite, and the existing Supabase shared-data model. Do not assume login, access controls, or another backend.
3. Ask only questions the repository cannot answer when the choice materially affects the outcome.
4. Present a small set of options with user impact, implementation impact, and a recommendation.
5. Record durable decisions in the current design authority when appropriate.
6. Do not implement, commit, create plans, use browser mockups, or dispatch agents unless separately asked.

## Design checks

- Do not invent identity, access, data-retention, sharing, offline, or scoring rules before approval.
- Keep phone interaction, accessibility, feedback, and interrupted connectivity in scope when relevant.
- State unresolved choices explicitly instead of inheriting assumptions from unrelated projects.

End with confirmed decisions, open questions, and the smallest next action.
