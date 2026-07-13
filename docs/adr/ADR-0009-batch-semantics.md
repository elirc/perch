# ADR-0009: Bounded, partially successful batches

## Status
Accepted

## Decision
Bulk commands require a client retry key, deduplicate at most 100 application IDs, and report success or failure per item. Retrying a partially completed command must not repeat completed effects.

CSV imports likewise return source row numbers and validation outcomes. The request is an envelope around independent domain actions, not a promise that unrelated candidates form one database transaction.
