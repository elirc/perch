# ADR-0003: Candidate Profile Separate from Job Application

- Status: Accepted
- Date: 2026-07-12

## Decision

Candidate is the organization-scoped person/profile. Application is the unique
candidate×job relationship and owns current pipeline stage. Pipeline stages belong
to jobs. Tags describe candidates; future stage history describes applications.

## Alternatives

A stage directly on Candidate cannot represent two simultaneous jobs. Duplicating
the candidate per application fragments resume, comments, source, and identity.
Global stages cannot express job-specific hiring processes.

## Consequences

Recruiters can update a person once while each hiring process evolves independently.
Queries need intentional joins, but authorization and reporting now have correct
aggregate boundaries.
