# Blind code review — 60 minutes

Review the **current `main` branch** of Perch (not the incident branches). Do not open
`FLAW-LEDGER.local.md`, `docs/sprints/flaw-ledger.md`, or `docs/incidents/` first — they
are answer keys for a different exercise and will spoil this one.

Scope: `apps/api/src`, `apps/web/src`, `packages/shared/src`, `packages/db/src`.

## Task

In 60 minutes, produce a written list of findings, each with:
- **Severity**: blocker / high / medium / low
- **Evidence**: file + line (or function name)
- **Why it matters in production** (not "this is bad practice" — the actual failure mode)

Cover at least: correctness, security, data integrity, concurrency, failure handling,
performance, operability, tests, maintainability. You will not find something in every
category, and that's fine — say so.

Specifically look at:
1. `apps/api/src/sessions.ts` and `packages/db/src/auth.ts` — how does `signIn` decide someone
   is who they say they are?
2. `apps/api/src/careers.ts` — the `#attempts` map backing the idempotency key. What is its
   lifecycle for a **successful** submission vs a failed one?
3. `apps/api/src/app.ts` — the `savedViews` map declared inside `buildApi`. Every other piece of
   state in this app goes through a `*Repository` interface. This one doesn't. Why might that matter?
4. `apps/api/src/app.ts`'s `/applications/bulk-stage` handler vs `apps/web/src/BulkWorkspace.tsx`.
   How many requests does one "bulk" action actually make, and how are partial failures reported
   back to the person who clicked the button?
5. `apps/api/src/server.ts` vs `docs/runbooks/deploy-and-rollback.md` and
   `docs/runbooks/backup-and-restore.md`. What repositories does the running server actually wire
   up? Do the runbooks' claims match?
6. `apps/web/src/CandidateSearch.tsx`, `apps/web/src/ReportingWorkspace.tsx` — client-side state
   that drives a network request on every keystroke/change with no debounce, and a `jobId` text
   `<input>` (not a `<select>`) that lets a recruiter type any string into a report query.

## Deliverable

A findings list, ranked by production severity, in your own words. Note which findings look like
typical **old-AI-generated smells** (docs claiming something the code doesn't do, state that quietly
bypasses the app's own repository pattern, unbounded in-memory growth) versus genuine domain bugs.

When done, compare against `training/_answers/review.md` using `training/_answers/COMPARE.md`.
