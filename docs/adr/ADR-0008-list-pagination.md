# ADR-0008: Candidate list pagination contract

## Status
Accepted for the first implementation; scheduled for evidence-based review in Sprint 12.

## Decision
Candidate searches use one normalized query for URL state, saved views, and the API. Results are ordered newest-first and return a bounded page, total, and continuation position.

The contract deliberately exposes ordering and continuation semantics so later performance work can test continuity under concurrent inserts rather than treating pagination as a UI detail.
