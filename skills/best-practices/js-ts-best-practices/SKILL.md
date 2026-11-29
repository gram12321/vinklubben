---
name: js-ts-best-practices
description: Use for Vinklubben React and TypeScript features, shared data contracts, browser behavior, and safe refactoring.
---

# React and TypeScript Best Practices

Use this skill for implementation after `../../vinklubben-project/SKILL.md` establishes scope. Follow verified project structure; do not invent modules or import assumptions from other projects.

## Use when

- Writing or refactoring React components, hooks, TypeScript domain behavior, data access, or shared types.
- Changing state flow, forms, input validation, or asynchronous UI behavior.
- Reviewing a TypeScript change for clear ownership and safe data handling.

## Rules

- Keep components focused on rendering and interaction. Move non-trivial reusable rules and transformations into typed functions outside components.
- Use explicit domain types, narrow unions, exhaustive handling, and type guards; avoid `any`.
- Keep asynchronous loading, saving, errors, and empty states visible to users.
- Treat data shared among members as a product and security boundary. Never add identity, permissions, secrets, or backend calls by assumption.
- Follow existing module boundaries. Avoid unnecessary exports, wrappers, compatibility layers, and abstractions.
- Do not assume Tailwind, a state library, router, test framework, or database exists; inspect package files and source first.
- Use `../supabase-best-practices/SKILL.md` only for an approved concrete Supabase task.

## Workflow

1. Identify the smallest ownership area and inspect its current contract.
2. Make the smallest typed change that meets the requested behavior.
3. Add or update focused tests when requested or when needed to verify risky behavior.
4. Run the smallest relevant check available; confirm the command exists first.
