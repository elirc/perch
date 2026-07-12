# ADR-0001: Functional Core Behind Repository and HTTP Ports

- Status: Accepted
- Date: 2026-07-12

## Context

Perch must work with Prisma/Postgres in development while every PR gate remains
fast and infrastructure-free. Job rules are also needed by imports and future jobs.

## Decision

Keep state-independent domain rules in `packages/shared`. Define persistence
behavior as interfaces in `packages/db`, with an in-memory executable contract and
a Prisma-shaped production adapter. Fastify validates HTTP input and composes the
domain/repository; React consumes only REST contracts.

## Alternatives considered

- Call Prisma directly in routes: less code initially, but database-bound tests and
  mixed validation/authorization/persistence concerns.
- Put all business rules in React/API handlers: duplicates invariants across entry
  points and makes bulk/public flows inconsistent.
- Use mocks of Prisma: tests implementation details instead of repository behavior.

## Consequences

There are more named types and adapters, but tests state durable behavior. Domain
logic remains reusable and CI stays DB-less. Adapter contract tests must prevent
the memory and production implementations from drifting.
