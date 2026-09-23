# Perch — technical questions, reference answers (sealed)

Terse — these are meant to check your answer, not replace writing your own first.

1. **Two application routes.** The public route has no auth and a narrower, public-safe input
   shape (`publicApplicationBody`: no `tags`, no arbitrary `candidateId`, requires an
   `idempotencyKey`); the internal route requires `candidate:manage` and takes a pre-existing
   `candidateId` (a recruiter attaching an already-known candidate to a job). Merging them would
   force the public path to either accept `candidate:manage`-gated fields from an anonymous caller
   or force the internal recruiter flow through the public idempotency-key/candidate-creation path
   it doesn't need — conflating "public safe surface" with "internal trusted surface" is the thing
   to avoid architecturally (see ADR-0005, `docs/concepts/public-trust-boundaries.md`).

2. **Idempotency key scope.** Without `organizationId`/`jobId` in the key, two different
   organizations' candidates (or the same candidate applying to two different jobs) reusing the
   same random UUID by coincidence — or a client bug that reuses a key across jobs — would
   collide and the second apply would silently return the first's cached result instead of
   creating a new application. Scoping the key to org+job+key makes the *combination* unique.

3. **Concurrent moves today.** Read `RecruitingService.move` (`apps/api/src/recruiting.ts:21-30`):
   it reads the application, finds the destination stage, computes the transition via
   `moveApplication(...)`, then calls `repository.saveTransition`. Whichever request's
   `saveTransition` call reaches the repository last simply overwrites — there's no
   read-then-conditional-write guard visible in this service method itself; the actual
   concurrency-safety (if any) lives inside the repository's `saveTransition` implementation and
   the `moveApplication` domain function's transition record — that's exactly where to look next,
   not at the ledger's already-answered planted flaw.

4. **Compound cursor.** A timestamp-only cursor breaks under ties: `Date.now()`-resolution
   `createdAt` values are not guaranteed unique (multiple candidates created in one bulk import,
   for instance, could share a millisecond). A cursor of just the timestamp can't tell you *which*
   of several same-timestamp rows you already returned, causing skipped or duplicated rows across
   pages. Appending `id` (itself unique) as a tiebreaker makes the cursor a total order.

5. **Unmemoized groupApplications.** At demo scale (a handful of stages/applications) it doesn't
   matter — it's O(stages × applications), trivially fast. It starts to matter once a job's
   applicant count grows into the hundreds+ and `PipelineBoard` re-renders on every keystroke/state
   change elsewhere in the tree; first reach for `useMemo` keyed on `[stages.data, applications.data, jobId]`
   before reaching for a server-side change, since the computation itself is cheap and pure — the
   cost is doing it on every render, not the algorithm.

6. **Over-broad invalidation.** Invalidating `["applications", "demo"]` (not scoped to the current
   `jobId`) refetches the *entire* applications list for the whole organization after moving one
   card on one job's board, even though only that job's data changed. User-visible cost: an
   unnecessary full-list refetch (extra latency/loading flicker) and, at scale, needless load on
   the API for jobs the user isn't even looking at.

7. **Missing test tooling.** `@testing-library/react` (plus a DOM environment — `jsdom` or
   `happy-dom` — configured in a `vitest.config.ts`, since Vite/Vitest defaults to a `node`
   environment) are absent. The first component test worth adding is `CareersPage.tsx`'s apply
   form: it's public-facing, has real business logic (idempotency key, email validation), and is
   exactly where incident 002 lives — a render test asserting the error message appears/disappears
   correctly would have caught that regression class at PR time instead of via a support ticket.

8. **Cross-org token.** `authorize()` short-circuits on `principal?.organizationId === organizationId`
   — a valid session for org A used against an org B route fails that equality check, `authorize`
   returns `undefined`, and the route handler responds `403 Forbidden` (see any handler's
   `if (!(await authorize(...))) return reply.code(403).send({ error: "Forbidden" });`). It never
   reaches the `can()` capability check for a cross-org token.

9. **Smallest real-auth change.** Add a `passwordHash` (or equivalent secret verification) field to
   `AuthRepository`'s user record and a new method like `verifyCredential(email, secret): Promise<UserRecord | undefined>`;
   change `SessionService.signIn(email, organizationId)` to `signIn(email, secret, organizationId)`
   and call `verifyCredential` before `findUserByEmail`'s current membership check — the
   `AuthRepository` interface shape barely changes (one new method), and `principalForToken`/session
   issuance logic is untouched since it already only runs after identity is established.

10. **Wiring Postgres.** `server.ts` would construct the Prisma-backed repository classes from
    `packages/db/src/index.ts` (passing a real `PrismaClient`) instead of calling
    `createDemoRepositories()`, and pass those into `buildApi(...)`. Check first: `buildApi`'s
    parameter types (`JobRepository`, `RecruitingRepository`, `InterviewRepository`, `AuthRepository`,
    and the optional `CollaborationRepository`/`OfferRepository`) — confirm every Prisma class in
    `packages/db/src/index.ts` actually implements the full interface (not just the methods the demo
    repo happens to share), since TypeScript structural typing means a partial implementation could
    compile against `any`-typed call sites but fail at runtime on a method never exercised by the
    demo seed data.
