# Focused Architecture Changes

Use this reference only during an explicitly requested architecture review.

| Smell | Smallest useful response | Avoid |
|---|---|---|
| Same transformation repeated | Extract a named function when callers share the rule | A generic framework for one use |
| UI owns complex behavior | Move the rule to a typed module | Splitting trivial view logic |
| Database details spread through views | Introduce a narrow data-access boundary | An elaborate repository layer without need |
| Unclear ownership of member data | Resolve product access rules before implementation | Guessing permissions from UI visibility |
| Oversized module | Separate stable responsibilities with clear callers | Moving files solely to satisfy a pattern |

For each proposal, explain current friction, affected files, ownership, user or maintenance benefit, risk, and focused verification. Wait for direction before a broad refactor.
