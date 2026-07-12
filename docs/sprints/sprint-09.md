# Sprint 09 — Bulk Actions and CSV

## Goal
Move/reject cohorts and exchange candidate data without corrupting records.

## Scope
In: selection model, bounded bulk commands, CSV import/export, row-level errors.
Out: arbitrary spreadsheet formats and background million-row imports.

## Teaching focus
Partial failure, idempotent batches, RFC-style quoting, property-based round trips.

## Planned artifacts
ADR-0009 batch semantics; concept note on CSV as a real grammar.

## Exercises
Import quoted commas/newlines; retry a partially completed bulk rejection.
