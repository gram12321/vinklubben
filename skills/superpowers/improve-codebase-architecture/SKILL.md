---
name: improve-codebase-architecture
description: Use for an explicitly requested architecture review or focused cleanup of Vinklubben React and TypeScript code.
---

# Improve Codebase Architecture

Review architecture through current code and concrete product needs. Keep the smallest useful boundaries; do not design around hypothetical future features.

## Principles

- Keep React components focused on rendering and user interaction.
- Put non-trivial deterministic behavior in small typed functions that can be reasoned about independently of rendering.
- Keep shared-data access and external services behind clear boundaries when they exist.
- Treat member identity, authorization, persistence, and offline requirements as product decisions, not architecture assumptions.
- A boundary earns its cost when it reduces coupling, enables focused verification, or isolates a real external system.
- Use [DEEPENING.md](DEEPENING.md), [INTERFACE-DESIGN.md](INTERFACE-DESIGN.md), and [LANGUAGE.md](LANGUAGE.md) only when they help explain a concrete finding.
