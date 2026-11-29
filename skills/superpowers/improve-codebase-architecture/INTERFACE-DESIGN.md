# Interface Design

A useful interface exposes the behavior a caller needs while keeping implementation details private.

- Prefer simple typed inputs and outputs that reflect current product behavior.
- Keep presentation formatting and browser/framework details at the edge when the separation is useful.
- Avoid speculative interfaces for features that do not yet exist.
- Make asynchronous data and errors explicit when they affect user-visible behavior.
