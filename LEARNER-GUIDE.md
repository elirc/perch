# Learner Guide

Perch is studied, not implemented by the learner. For every sprint:

1. Read the milestone and stakeholder story to understand the user outcome.
2. Read the sprint playbook, noting scope, teaching focus, and exclusions.
3. Read commits oldest-to-newest. The history is designed as schema → pure domain
   core/tests → repository/API → UI → ADR/concept.
4. Read inline PR comments at the exact lines they discuss. Compare Author,
   Reviewer, and Stakeholder priorities.
5. Read the design-debate thread and find the documented conclusion.
6. Run the gate, then attempt the PR exercises without reading later sprints.
7. After Sprint 15, revisit earlier reviews using the revealed flaw ledger and ask
   which assumptions reviewers missed.

Do not begin with the final source tree. The teaching value is in how decisions and
invariants evolve across the review history.

## The history you are studying

`git log --oneline` on `main` shows the course in order:

| Commit | PR | Sprint |
| --- | --- | --- |
| `6ba9ac5`, `9c437cc` | — | course charter and curriculum map |
| `e78e357` | #5 | 01 Job CRUD walking skeleton |
| `f2bf0ba` | #10 | 02 sessions and role capabilities |
| `5210b12` | #15 | 03 candidates, applications, pipelines |
| `9b1815e` | #20 | 04 pipeline board, ordering, activity |
| `9936b70` | #25 | 05 public careers and application MVP (`v0.5.0`) |
| `5b4d298` | #30 | 06 interviews and structured scorecards |
| `6b70276` | #35 | 07 comments, mentions, notifications |
| `d7f57c8` | #40 | 08 search, filters, pagination |
| `e5f024b` | #45 | 09 bulk actions and CSV |
| `3357599` | #50 | 10 offers and approval chains |
| `932fec5` | #55 | 11 object-level candidate authorization |
| `8aaaf68` | #60 | 12 stable pagination and truthful reporting |
| `e8f4a1e` | #65 | 13 security hardening and flaw harvests |
| `2506278` | #70 | 14 product polish and executable demo |
| `8408f59` | #75 | 15 production readiness and retrospective (`v1.0.0`) |
| `1cfb059` | #76 | expanded tests + `TESTING.md` |

Each squash commit is the whole sprint; the ordered teaching commits, inline comments and debates
live on the GitHub PRs. Locally, `git show <sha> --stat` tells you which layers a sprint touched.

## Where things live (code map)

The source is written densely — many functions are a single long line — so read by symbol, not by
scrolling.

- **Pure domain core** — `packages/shared/src/`: `job.ts`, `pipeline.ts`, `ordering.ts`
  (fractional ordering), `recruiting.ts`, `interviews.ts`, `offers.ts` (`draftOffer`, `submitOffer`,
  `decideOffer` enforce ordered approvals), `search.ts`, `bulk.ts`, `reporting.ts`,
  `public-careers.ts`, `object-policy.ts`, and `auth.ts` (the role → capability table and
  `requireCapability`). Each has a sibling `*.test.ts`.
- **Repositories** — `packages/db/src/`: repository contracts and deterministic in-memory adapters
  (`index.ts`, `auth.ts`, `recruiting.ts`, `interviews.ts`, `collaboration.ts`), the demo seed, and the
  Prisma schema at `packages/db/prisma/schema.prisma` (the intended Postgres model; nothing runs
  against it).
- **API** — `apps/api/src/app.ts` builds every Fastify route in `buildApi` (line 35). Its
  `authorize` helper (lines 44-49) is the single gate: bearer token → session principal → same
  organization as the route → capability check. Object-level helpers `candidateVisible` and
  `applicationVisible` (lines 51-52) add the Sprint 11 IDOR fix on top. Services:
  `sessions.ts`, `jobs.ts`, `recruiting.ts`, `interviews.ts`, `careers.ts`.
- **Web** — `apps/web/src/`: one workspace component per feature (`PipelineBoard.tsx`,
  `CandidateSearch.tsx`, `OfferWorkspace.tsx`, `ReportingWorkspace.tsx`, …) with small tested helper
  modules (`pipeline.ts`, `jobs.ts`, `careers.ts`, `interviews.ts`, `recruiting.ts`).

## Check yourself while studying

1. **Goal:** explain the authorization order.
   **Check:** for a request to another organization's route with a valid token, you can say which
   condition in `authorize` (`apps/api/src/app.ts:44-49`) returns `undefined`, and why that is checked
   before the capability.
2. **Goal:** see capabilities as the stable API.
   **Check:** from `packages/shared/src/auth.ts`, list which capability an `interviewer` lacks compared
   with a `recruiter` (`job:manage`, `candidate:manage`) and find one route in `app.ts` that would deny
   them because of it.
3. **Goal:** trace the public idempotency claim.
   **Check:** in `apps/api/src/careers.ts`, show that two calls with the same organization, job and
   `idempotencyKey` return the same in-flight promise (lines 9-13), and that a failed attempt removes
   its key so a retry can run again (line 12).
4. **Goal:** connect a sprint to a flaw.
   **Check:** after Sprint 15, pick one entry in `docs/sprints/flaw-ledger.md` and name the commit (from
   the table above) that planted it and the one that harvested it.

## Review notes for when you finish

These are properties of the final code worth discussing, not hidden flaws from the ledger:

- **Demo sign-in has no secret.** `SessionService.signIn` (`apps/api/src/sessions.ts:6-15`) accepts an
  email and organization id and issues an 8-hour session if the membership exists; there is no password
  or one-time code. That matches "demo sign-in" in the README but must not be mistaken for an auth
  design.
- **Public idempotency is per process.** `CareersService` keeps attempts in an in-memory `Map`
  (`apps/api/src/careers.ts:6`) that is never pruned after success, does not survive a restart, and keys
  only on organization, job and idempotency key — a retry with the same key but a different payload gets
  the first result.
- **Partial writes on the public path.** `applyOnce` creates the candidate, then the application, then
  the receipt intent (`careers.ts:19-22`) with no transaction; a failure after the first write leaves an
  orphan candidate and, because the key is deleted on failure, a retry creates a second one.
  `training/extended-course/02-write-order-partial-failure-and-validation.md` builds on exactly this.
