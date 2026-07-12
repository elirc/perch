# Perch Product and Course Specification

## Product thesis and personas

Perch is a CRUD-rich ATS. Recruiters own jobs, candidate flow, communication, and
offers. Hiring managers configure pipelines and make decisions. Interviewers see
only assigned candidates and submit scorecards. Administrators manage organization
access. Candidates browse the public careers surface and apply without a session.

The authenticated SPA favors dense list/detail workflows, keyboard-accessible forms,
optimistic interaction, stable pagination, and explicit authorization. The public
careers page exposes only open jobs and a validated application boundary.

## Data model

- `Organization` owns users, jobs, candidates, tags, and outbound events.
- `User`, `Membership`, and `Session` model identity plus admin, hiring-manager,
  recruiter, and interviewer permissions.
- `Job` stores title, department, location, description, and draft/open/closed state.
- `PipelineStage` belongs to a job and uses a sortable fractional position.
- `Candidate` stores profile, resume text, source, and many-to-many tags.
- `Application` joins candidate to job, points at the current stage, and owns an
  append-only `StageHistory` and general `Activity` stream.
- `Interview` stores schedule, stage, and panel assignments; `Scorecard` stores one
  structured rating/feedback submission per interviewer.
- `Comment`, `Mention`, and `Notification` connect collaboration to candidate access.
- `Offer`, `OfferApproval`, and `OfferEvent` preserve draft/sent/accepted/declined
  state and ordered approval decisions.
- `OutboundMessage` records fake email intent; Perch never sends real email.

All tenant-owned records carry `organizationId`. Mutable records carry timestamps
and version fields where optimistic concurrency matters. History/event records are
append-only. Production repositories target Prisma/Postgres; domain services depend
on interfaces and CI uses in-memory fakes.

## Architecture

```text
apps/web (React/Vite) ──HTTP──> apps/api (Fastify/Zod)
                                  │ repository interfaces
                      ┌───────────┴───────────┐
                      │                       │
             packages/db Prisma       in-memory CI fakes
                      │
                   Postgres

packages/shared: state machines, permissions, ordering, CSV, reports
packages/config: strict TS and ESLint policy
```

## Fifteen-sprint course

| Sprint | Goal | Principal deliverables |
|---|---|---|
| 01 | Job walking skeleton | monorepo, strict gate, Job domain/repository/API/SPA, ADR-0001 |
| 02 | Identity and roles | users, sessions, memberships, route guards, permission matrix |
| 03 | Candidate foundation | candidates, tags, applications, job pipelines, relational schema |
| 04 | Pipeline board | fractional stage ordering, transitions, optimistic board, activity history |
| 05 | Public careers MVP | open-job board, public application form, fake receipt, `v0.5.0` |
| 06 | Interviews | scheduling, panel membership, scorecards, structured feedback |
| 07 | Collaboration | candidate comments, mentions, notifications, fake outbound events |
| 08 | Search and lists | filters, stable list contracts, pagination, saved recruiter views |
| 09 | Operations at scale | bulk move/reject and property-tested CSV import/export |
| 10 | Offers | approval chain and offer state machine with immutable event history |
| 11 | Authorization depth | interviewer object scoping, tenant isolation, security-focused tests |
| 12 | Reporting/performance | funnel/time-in-stage, N+1 audit, indexes, pagination correctness |
| 13 | Hardening | threat model, security audit, secret/dependency gates, flaw harvests |
| 14 | Product polish | errors/empty/loading states, a11y, seed data, convincing demo script |
| 15 | Production readiness | deploy/restore/incident runbooks, postmortem, revealed ledger, retrospective |

Sprints 01–05 are Phase 1 and release `v0.5.0`. Sprints 06–15 complete Phase 2 and
release `v1.0.0`. Every sprint follows the issue→ordered commits→PR review/debate→
green CI→squash merge ritual in `CONTRIBUTING.md`.

## Global invariants

- Cross-organization access is denied even when an identifier exists.
- Interviewers can read only candidates assigned through their interviews.
- Stage movement and its history/activity are one atomic logical operation.
- Offer and application state transitions follow explicit state machines.
- Public and bulk ingestion are idempotent or surface duplicates safely.
- Pagination is stable under concurrent inserts; reports derive from immutable history.
- CSV round-trips quoted fields without loss; fake outbound intent is auditable.
