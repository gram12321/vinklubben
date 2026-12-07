---
name: supabase-best-practices
description: Use when Vinklubben has an approved concrete requirement for Supabase data, queries, access policies, or backend behavior.
---

# Supabase Best Practices

Supabase is the app's current shared-data service. Use this skill for concrete Supabase data, query, access-policy, or backend changes after the requirement and access model have been established.

## Use when

- Designing or implementing approved Supabase/Postgres tables, queries, indexes, migrations, RLS, or realtime behavior.
- Diagnosing a configured Supabase query, access-policy, or performance issue.

## Do not use when

- A feature can meet the confirmed need without a database and no backend choice has been made.
- Adding a backend merely for convenience or speculative future needs.

## Rules

- Treat wine notes, itinerary entries, and price guesses as member data. Define who can read, create, update, and delete each record before implementation.
- Never expose a service-role key in browser code. Use only publishable client credentials in the browser and enforce access in database policies.
- Keep database access behind a small data-access boundary; UI should not embed SQL or authorization assumptions.
- Use constraints, indexes, parameterized queries, least privilege, and row-level security where applicable.
- Define identity, guest access, offline behavior, retention, and failure handling before persisting real trip data.
- Keep detailed SQL and Postgres guidance in `references/`; consult only relevant references.

## Workflow

1. Confirm the approved data requirement and member access model.
2. Inspect current project configuration and the smallest relevant reference.
3. Define ownership and policy boundaries before schema or client changes.
4. Implement only the required schema, policies, and access path.
5. Verify focused behavior and access restrictions; report what was and was not exercised.
