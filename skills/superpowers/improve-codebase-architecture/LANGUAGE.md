# Architecture Language

| Term | Meaning |
|---|---|
| UI component | React code that renders data and receives user interaction. |
| Domain behavior | Typed rules or transformations that describe product behavior. |
| State | Current values used by the experience; storage and ownership must be verified. |
| Data-access boundary | Code responsible for communicating with a database or external service, if one exists. |
| Persistence | Saving data beyond the current page or session; product behavior must be explicit. |

- A boundary earns its cost only when it isolates an actual concern or makes behavior easier to verify.
- Do not create pass-through wrappers, generic repositories, or barrel files without a concrete need.
- Use current project terminology; do not copy domain terms from unrelated projects.
