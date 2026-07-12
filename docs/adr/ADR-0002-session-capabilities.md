# ADR-0002: Tenant Membership Sessions and Capability Checks

- Status: Accepted
- Date: 2026-07-12

## Decision

A session identifies one user inside one organization membership. Route code asks
for named capabilities (`job:read`, `job:manage`) rather than branching on role
strings. Every protected repository call receives the organization from the
authenticated principal/route agreement, never from a writable body.

## Alternatives

Global user roles fail for consultants in multiple organizations. UI-only guards
expose APIs. Role comparisons scatter policy. A full external policy engine adds
operational weight before Perch needs dynamic policies.

## Consequences

Capability changes are centralized and tests read as business rules. Object-level
candidate scope is deliberately deferred to Sprint 11; a role capability alone is
not sufficient for interviewer access.
