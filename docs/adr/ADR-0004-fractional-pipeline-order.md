# ADR-0004: Fractional Positions and Append-Only Stage Activity

- Status: Accepted
- Date: 2026-07-12

## Decision

Pipeline stages store numeric positions. A move chooses the midpoint between its
new neighbors, avoiding a write to every sibling. Application movement returns both
the next Application value and an append-only activity intent; the repository saves
those effects as one persistence operation.

## Alternatives

Contiguous integer positions are simple but rewrite O(n) rows. Linked-list pointers
make local moves cheap but complicate ordering queries and corruption repair.
Event-only application state makes reads and migrations heavier than this product needs.

## Consequences

Most reorders update one row and normal reads remain `ORDER BY position`. Repeated
midpoints eventually need a maintenance rebalance. Activity provides actor/reason/
before/after evidence and must never be edited as current state changes.
