# ADR-0000: Repository-as-Curriculum Charter

- Status: Accepted
- Date: 2026-07-12

## Context

A junior engineer needs to learn how a relational product is shaped through
requirements, review, failure, and correction—not merely inspect a finished tree.

## Decision

Build Perch as fifteen sequential, squash-merged sprint PRs. Each PR includes
persona-voiced issues, ordered commits, DB-less domain tests, inline teaching review,
a design debate, an ADR, a concept note, and exercises. Five plausible flaws are
planned privately, merged silently, then harvested later through RED→GREEN history.

The runtime is a strict TypeScript pnpm/Turborepo monorepo: React/Vite web, Fastify
API, Prisma/Postgres adapter, pure shared domain, and shared config. API behavior is
defined against repository interfaces so CI never requires infrastructure.

## Consequences

History and discussion quality are first-class deliverables. Sequential work costs
more time than one bulk implementation, but preserves causality and review context.
The final source alone is intentionally insufficient to receive the full lesson.
