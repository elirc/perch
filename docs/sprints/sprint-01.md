# Sprint 01 — Job Walking Skeleton

## Goal
Create one job end-to-end and establish the monorepo/gate conventions.

## Scope
In: strict config, Job model/domain, repository interface + memory/Prisma adapters,
Fastify CRUD, recruiter job list/editor, CI. Out: auth, pipelines, public careers.

## Teaching focus
Vertical slices, boundary validation, repository seams, and two test speeds.

## Planned artifacts
ADR-0001 monorepo boundaries; concept note on functional core/imperative shell.

## Exercises
Add a remote-workplace enum; make duplicate job handles fail at the repository seam.
