# Blind code review — reference findings (sealed)

Ranked by production severity. "Old-AI smell" tag marks findings typical of LLM-generated
course scaffolding rather than an ordinary human bug.

## Blocker

1. **Sign-in has no credential check at all.** `SessionService.signIn` (`apps/api/src/sessions.ts:6-9`)
   only checks that a user with the given email exists and has a membership in the given
   organization — there is no password, magic link, or any other secret in the loop. Anyone who
   knows (or guesses) a teammate's email can sign in as them via `POST /sessions`. **Old-AI smell**:
   it *looks* like an auth flow (issues a bearer token, sets an expiry) but authenticates nothing;
   this is exactly the "fake integration that looks real" pattern to watch for. If this pattern is
   ever copied into a real product without adding a real credential check, it's a full account
   takeover. See `docs/security/threat-model.md` — confirm whether it discloses this or presents
   sign-in as already hardened.

2. **The running server never uses the Prisma-backed repositories.** `apps/api/src/server.ts`
   imports `createDemoRepositories` from `@perch/db/demo-seed` and wires those into `buildApi`.
   The real `PrismaJobRepository`-style classes in `packages/db/src/index.ts` exist and are
   exported, but nothing in `apps/api` ever constructs or uses them. **Old-AI smell**: `docs/runbooks/deploy-and-rollback.md`
   and `docs/runbooks/backup-and-restore.md` describe deploy/restore procedures as if the app
   persists to a real database. As shipped, a restart of `apps/api` loses every job, candidate,
   application, and offer — there is nothing to back up. This is "docs claiming something the code
   doesn't do."

## High

3. **Idempotency map in `CareersService` grows forever on success and is never evicted.**
   `apps/api/src/careers.ts:6-12` — `#attempts` is a `Map` keyed by `org:job:idempotencyKey`.
   The entry is deleted only in the `.catch()` branch (`attempt.catch(() => this.#attempts.delete(key))`);
   a **successful** application leaves its promise in the map for the lifetime of the process.
   On a real careers page this is unbounded memory growth proportional to total applications ever
   received, with no TTL and no cap — a slow memory leak that only shows up after the app has been
   up for weeks.

4. **`savedViews` bypasses the repository pattern entirely.** `apps/api/src/app.ts:42` declares
   `const savedViews = new Map<string, SavedView>()` inside `buildApi`, while every other piece of
   state (`jobs`, `recruiting`, `interviews`, `collaboration`, `offers`) goes through an injected
   `*Repository` interface that the demo/Prisma implementations both satisfy. Saved views can never
   be backed by Prisma without a second refactor, are lost on every restart, and are invisible to
   anything that inspects the app through its repository seams (tests, seeding, the eventual real
   DB). **Old-AI smell**: inconsistent adherence to the app's own architecture — the one feature
   added without following the established pattern.

5. **Bulk stage-move makes N sequential round trips, not one batch.**
   `POST /organizations/:organizationId/applications/bulk-stage` (`apps/api/src/app.ts:181`) does
   `for (const applicationId of command.applicationIds) { await recruiting.move(...) }` — up to 100
   applications (per `bulkMoveBody`'s `.max(100)`), each one awaited before the next starts. With a
   real DB behind `RecruitingRepository`, this is 100 sequential transactions per bulk action; a
   recruiter selecting 100 rejected candidates (`apps/web/src/BulkWorkspace.tsx`) pays for 100x the
   latency of a single move with no batching, and there's no partial-failure rollback — succeeded
   moves before a failure stay moved.

6. **No rate limiting on the public careers application endpoint.** `POST
   /careers/:organizationId/jobs/:jobId/applications` (`apps/api/src/app.ts:56`) is unauthenticated
   by design (public careers page) and protected only by a client-supplied idempotency key, which an
   attacker fully controls (a new UUID per request defeats it trivially — see `apps/web/src/CareersPage.tsx:7`,
   `submissionKey.current` is generated once per page load, not once per person). There is no
   Fastify rate-limit plugin registered in `app.ts`. Nothing stops a scripted flood of candidate
   records.

## Medium

7. **Reporting requires `candidate:manage`, not a read capability.** `GET
   /organizations/:organizationId/reports/funnel` (`apps/api/src/app.ts:189`) authorizes on
   `"candidate:manage"` while every other read-only endpoint in this file authorizes on
   `"candidate:read"`. A read-only "interviewer" or reporting-only role (check `can()` in
   `packages/shared`) is locked out of a report that changes nothing.

8. **`CandidateSearch` and `ReportingWorkspace` fire a network request on every keystroke, unthrottled.**
   `apps/web/src/CandidateSearch.tsx:2` — `useQuery({ queryKey: ["candidate-search", text, cursor], ... })`
   with `text` bound directly to the `<input onChange>` handler; every character typed changes the
   query key and fires a fetch. `ReportingWorkspace.tsx` does the same with a free-text `jobId`
   input. At course scale this is invisible; it's the shape of bug that becomes a real "why did our
   candidate-search endpoint's request volume 10x" incident once real users type at a normal pace.
   (This exact bug class — a naive fix for it — is what incident 001 in `training/incidents/` is
   built from; don't let this finding spoil it if you haven't done that exercise yet.)

9. **`ReportingWorkspace`'s job selector is a free-text `<input>`, not tied to the job list.**
   `apps/web/src/ReportingWorkspace.tsx:2` — the funnel report's `jobId` field is a plain text box,
   while `PipelineBoard.tsx` gets its job list from `listJobs` and renders a `<select>`. A recruiter
   can type a stale or mistyped job ID and get a silently empty/misleading report (`cohort: 0`) with
   no indication the ID doesn't exist, instead of picking from the same job list every other
   workspace uses.

10. **CSV import validates presence but nothing else.** `POST
    /organizations/:organizationId/candidates/import-csv` (`apps/api/src/app.ts:182`) only checks
    `row.name && row.email` per row — no email-shape check (unlike the JSON candidate-creation path,
    which validates with `candidateBody`'s `z.string().email()`), no dedupe against existing
    candidates, no size/row-count cap beyond the raw 1MB body limit. A malformed bulk import can
    silently create candidates with garbage emails that the public application flow would have
    rejected.

11. **`principalForToken` does a plain `Map.get` and string compare, not constant-time.**
    `packages/db/src/auth.ts:23-25` — low severity for an in-memory teaching repo (no timing
    attack surface worth defending here), but worth naming so the habit of checking for
    timing-safe comparisons on secrets sticks before this pattern is reused somewhere it matters.

## Low / operability

12. **`Fastify({ logger: false })`** (`apps/api/src/app.ts:36`) — no structured logging in the
    actual running server; `docs/runbooks/incident-response.md` presumably assumes logs exist to
    triage from. Worth checking whether that runbook's steps are actually executable against this
    server as configured.

13. **No `.env`/secrets file found in the repo** during this review — nothing to report for secret
    handling. (Confirmed by search; report location only if you find one, never a value.)

## Tests

14. **Component-level frontend tests don't exist.** Every `.test.ts` file under `apps/web/src` tests
    a plain function (`careers.test.ts`, `jobs.test.ts`, `pipeline.test.ts`, `recruiting.test.ts`,
    `interviews.test.ts`) — none renders a `.tsx` component. There's no `@testing-library/react` or
    jsdom/happy-dom config in `apps/web/package.json` or any `vitest.config.*`. Rendering bugs,
    accessibility regressions, and event-handler wiring mistakes in the actual JSX (as opposed to
    the pure logic modules) are structurally untested. This is why the incidents added for this
    batch are written as plain-function regressions (a debounce utility, an email-validation
    function) rather than component-render bugs — the harness can't catch the latter yet.

## Not bugs — verified correct, don't waste review time here

- `packages/shared/src/bulk.ts`'s `parseCandidateCsv`/`exportCandidateCsv` round-trip quoted
  commas/newlines correctly (this was flaw #5 in `FLAW-LEDGER.local.md`, already fixed and
  property-tested in `bulk.test.ts`).
- `createCandidate` (`packages/shared/src/recruiting.ts:5-8`) trims/lowercases email and requires
  `@` — deliberately loose (teaching repo), not a bug in itself, but see incident 002's answer key
  for where a client-side check drifted stricter than this.
