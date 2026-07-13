# ADR-0014: Accessibility is workflow resilience

## Status
Accepted

## Decision
Every asynchronous workflow exposes loading, error, empty, success, and disabled states with semantic HTML. Keyboard focus remains visible, a skip link reaches the main workflow, reduced-motion preferences are honored, and an application boundary offers recovery from unexpected rendering errors.

Seed data is deterministic and shared by the CLI and server so accessibility and demo audits replay the same state.
