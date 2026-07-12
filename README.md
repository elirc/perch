# Perch

Perch is a Greenhouse/Lever-style applicant tracking system and a teaching
repository for junior engineers. The product is built through fifteen sequential
pull requests; the issues, ordered commits, inline reviews, debates, ADRs, concepts,
tests, and planted-then-harvested flaws are the curriculum.

Perch serves recruiters, hiring managers, interviewers, candidates, and public job
seekers. It covers jobs, pipelines, candidates, applications, interviews,
scorecards, offers, permissions, comments, notifications, search, bulk operations,
CSV, careers, and reporting without LLM features or real outbound email.

Start with [LEARNER-GUIDE.md](LEARNER-GUIDE.md), then read the sprint issue and PR
history in order. Product code arrives in Sprint 01; this first commit establishes
the rules by which every later change is taught and reviewed.

## Development

```bash
pnpm install
pnpm gate
pnpm dev
```

The Vite dev server proxies `/api` to Fastify on port 3001. Sprint tests execute
against in-memory repository implementations; `packages/db/prisma/schema.prisma`
defines the Postgres production model.
