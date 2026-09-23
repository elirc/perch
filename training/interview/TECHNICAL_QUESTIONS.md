# Perch — 10 technical questions

All reference real files in this repo. Answer from memory first; verify against the file after.

1. **API design.** `apps/api/src/app.ts` has two different routes that both create an
   "application" record: `POST /careers/:organizationId/jobs/:jobId/applications` (public) and
   `POST /organizations/:organizationId/jobs/:jobId/applications` (internal, requires
   `candidate:manage`). Why two routes instead of one route with different auth requirements
   depending on caller? What would break if they were merged?

2. **API design / idempotency.** `apps/api/src/careers.ts`'s `CareersService.apply` keys its
   `#attempts` map on `${organizationId}:${jobId}:${input.idempotencyKey}`. Why include
   `organizationId` and `jobId` in the key instead of trusting `idempotencyKey` alone to be
   globally unique? What's the failure mode if you dropped them?

3. **DB / concurrency.** `apps/api/src/recruiting.ts`'s `move()` reads an application, reads its
   stages, computes a transition, then calls `saveTransition`. Two recruiters click "move to
   Interview" and "move to Rejected" on the same application within milliseconds of each other.
   What decides who wins, and where in the code would you look to find out? (This is a *different*
   question from `FLAW-LEDGER.local.md`'s planted concurrency flaw — answer for the code as it
   reads today, not from the ledger.)

4. **DB / pagination.** `packages/shared/src/search.ts`'s `searchCandidates` implements
   cursor-based pagination via `cursorFor(candidate) = "${createdAt}|${id}"`. Why a compound
   cursor (timestamp + id) instead of just the timestamp? What goes wrong with a
   timestamp-only cursor if two candidates are created in the same millisecond?

5. **React / rendering.** `apps/web/src/PipelineBoard.tsx` calls `groupApplications(stages.data ?? [], ...)`
   on every render, unmemoized. Given the actual size of `stages.data` and `applications.data`
   in this demo app, does that matter? At what data scale would it start to matter, and what
   would you reach for first — `useMemo`, moving the computation server-side, or something else?

6. **React / data fetching.** `apps/web/src/PipelineBoard.tsx`'s `refresh` function calls
   `client.invalidateQueries` for `["stages", jobId]` and `["applications", "demo"]` after every
   move or reorder mutation. What's the user-visible cost of invalidating the *entire*
   `applications` list (not scoped to `jobId`) on every single-card move?

7. **Testing.** Every `.test.ts` file in `apps/web/src` tests a plain exported function
   (`jobStatusAction`, `groupApplications`, `publicJobHeading`, etc.) — none renders a `.tsx`
   component. What's missing from `apps/web/package.json`'s `devDependencies` that would be needed
   to actually render `CareersPage.tsx` in a test and assert on what a screen reader or a user
   would see? What's the first component-level test you'd add, and why that one first?

8. **Security / authz.** `apps/api/src/app.ts`'s `authorize()` helper checks
   `principal?.organizationId === organizationId && can(principal, capability)`. Walk through what
   happens if a Bearer token is valid (unexpired, real session) but for organization A, and the
   request path says organization B. Where exactly does the request get rejected, and with what
   status code?

9. **Security / authentication.** `apps/api/src/sessions.ts`'s `signIn(email, organizationId)`
   issues a session token given only an email that resolves to a user with a membership in that
   org — no password, no OTP, nothing else. In a teaching repo this is a deliberate simplification.
   If you were asked to add real authentication without changing the `AuthRepository` interface's
   shape any more than necessary, what's the smallest change to `signIn` and `AuthRepository` that
   would let it actually verify identity?

10. **Operability.** `apps/api/src/server.ts` wires `createDemoRepositories()` into `buildApi`,
    while `packages/db/src/index.ts` exports Prisma-backed repository classes that are never
    constructed anywhere in `apps/api`. If you were asked to make Perch actually persist data
    to Postgres for a real deploy, what has to change in `server.ts`, and what would you check
    first to make sure the Prisma repositories actually satisfy the same `JobRepository` /
    `RecruitingRepository` interfaces the demo ones do?
