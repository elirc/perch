# ADR-0005: Dedicated Public Careers Boundary

- Status: Accepted
- Date: 2026-07-12

## Decision

Expose separate unauthenticated routes and DTOs for open-job projection and
application submission. Never serialize authenticated Job/Candidate records to the
public surface. Re-read Job state during submission, validate tight length/type
limits, create the application before recording fake receipt intent, and return an
opaque not-found when the job is not publicly available.

## Alternatives

Reusing recruiter routes risks field leakage and couples candidates to session
semantics. A separately deployed careers service would improve isolation but adds
operations before traffic requires it. Real email is outside the course and would
make tests external-service dependent.

## Consequences

Public behavior stays intentionally small and DB-less testable. Fake outbound rows
make communication intent observable. Abuse controls can grow around this boundary
without infecting authenticated recruiter workflows.
