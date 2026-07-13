# Perch

Perch is a Greenhouse/Lever-style applicant tracking system and a teaching repository for junior engineers. The working product and the engineering curriculum were built through fifteen sequential, reviewed pull requests.

It covers jobs, candidates, applications, configurable pipelines, interviews, scorecards, comments, mentions, notifications, search, stable pagination, bulk actions, CSV, offers, reporting, public careers, permissions, security hardening, accessibility, and operational readiness. Outbound mail, calendars, e-signature, object storage, and cloud deployment are intentionally represented as fake intent boundaries.

## Architecture

```mermaid
flowchart LR
  Public[Public careers] --> API[Fastify API]
  Team[React recruiter UI] --> API
  API --> Core[Shared functional domain core]
  API --> Policy[Capability + object policy]
  API --> Ports[Repository ports]
  Ports --> Memory[Deterministic in-memory adapters]
  Ports -. production model .-> Postgres[(Prisma / Postgres)]
  API --> Intent[Fake outbound intent log]
```

- `apps/web`: Vite, React, TanStack Query, accessible workflow states.
- `apps/api`: Fastify route boundaries, Zod validation, services, policy orchestration.
- `packages/shared`: pure domain transitions, parsers, reports, and tests.
- `packages/db`: repository contracts, in-memory adapters, Prisma schema, demo seed.
- `docs`: 15 sprint playbooks, ADRs, concepts, audits, runbooks, incident exercise, and retrospective.

Organization scope is established from the authenticated route context. Interviewer reads additionally follow stored panel → application → candidate relationships. Durable transitions use explicit state machines or version comparison; public retries reserve idempotency keys before writes.

## Run it

Requires Node 20+ and pnpm 9.12.3.

```bash
pnpm install --frozen-lockfile
pnpm seed
pnpm gate
pnpm dev
```

- Web: `http://localhost:5173`
- API health: `http://127.0.0.1:3001/health`
- Demo sign-in: `recruiter@perch.test`, organization `demo`

The seed command verifies deterministic in-memory demo data. The Prisma schema describes the intended Postgres production model; this repository does not claim a live production database or cloud deployment.

## Study it

Start with [LEARNER-GUIDE.md](LEARNER-GUIDE.md), then traverse milestones and PRs in order. Each sprint has stakeholder issues, ordered commits, inline teaching comments, an author/reviewer exchange, a design debate, tests, an ADR, and a concept note. Use [TESTING.md](TESTING.md) as a practical guide to the repository's testing strategy and to writing your next high-value test.

| Phase | Pull requests | Outcome |
| --- | --- | --- |
| MVP | [#5](https://github.com/elirc/perch/pull/5)–[#25](https://github.com/elirc/perch/pull/25) | Jobs through public applications; `v0.5.0` |
| Full product | [#30](https://github.com/elirc/perch/pull/30)–[#50](https://github.com/elirc/perch/pull/50) | Interviews through offers |
| Evidence and hardening | [#55](https://github.com/elirc/perch/pull/55)–[#65](https://github.com/elirc/perch/pull/65) | IDOR, pagination, reporting, three security harvests |
| Readiness | [#70](https://github.com/elirc/perch/pull/70)–[#75](https://github.com/elirc/perch/pull/75) | Accessible demo, operations, retrospective; `v1.0.0` |

After Sprint 15, read the [revealed flaw ledger](docs/sprints/flaw-ledger.md) and [course retrospective](docs/COURSE-RETROSPECTIVE.md). The point is not that review caught everything; it is learning how better evidence changed the review system.

## Verification and limits

`pnpm gate` runs lint, type checks, tests, and builds across the monorepo. GitHub Actions additionally runs history-aware secret scanning and a high-severity dependency audit. Performance documents label local algorithm/query evidence and do not claim production capacity. Security checks are evidence, not penetration-test certification.

See [the demo script](docs/demo/DEMO-SCRIPT.md), [threat model](docs/security/threat-model.md), and [operational runbooks](docs/runbooks/incident-response.md).
