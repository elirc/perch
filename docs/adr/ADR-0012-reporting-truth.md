# ADR-0012: Reporting truth and bounded evidence

## Status
Accepted

## Decision
Every funnel names its cohort and denominator. Reached-stage counts derive from application state; completed time-in-stage derives from stage events. Open intervals are labeled separately rather than mixed into completed duration.

Performance evidence reports dataset, environment, query count, payload, and percentile. This teaching repository may demonstrate algorithms and budgets, but does not claim production capacity without production-like measurements.
