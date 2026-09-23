# Perch — STAR stories to complete after doing the work

Fill each one in after you've actually done the corresponding exercise. Don't write these from
imagination — an interviewer will ask "what happened when..." follow-ups the STAR format alone
won't survive if you haven't lived it.

## 1. Debugging story — incident 001 (search debounce)

- **Situation**: (the request-volume alert + recruiter's "flashing results" ticket)
- **Task**: diagnose why a PR titled "debounce candidate search input" made request volume worse,
  not better.
- **Action**: what you actually read first (the diff? the alert? the ticket?), and how you
  connected "timer is assigned but never cleared" to both symptoms.
- **Result**: the one-line fix, and the regression test (`debounce.test.ts`) that now guards it.

## 2. Trade-off story — incident 002 (careers email validation)

- **Situation**: a candidate blocked from applying by client-side validation that was *trying* to
  help (instant feedback) but drifted stricter than the API.
- **Task**: decide how to fix it without just deleting the "give instant feedback" feature the
  original PR was reasonably trying to add.
- **Action**: how you decided between "loosen the regex," "delete the client check," and "keep the
  regex but add a test that pins it to the server's rule" — and why.
- **Result**: what you'd tell the person who wrote the original PR about testing client validation
  against server validation, not in isolation.

## 3. Code review story — the blind review exercise

- **Situation**: reviewing `apps/api/src/sessions.ts` and `apps/api/src/server.ts` cold.
- **Task**: find that sign-in has no credential check, and that the deployed server only ever
  wires the in-memory demo repositories despite runbooks describing deploy/restore procedures.
- **Action**: what made you look at `server.ts` at all instead of stopping once `app.ts`'s routes
  looked reasonable — i.e., the habit of checking the entry point against the docs' claims.
- **Result**: how you'd rank and phrase these two findings for a PR comment versus a security
  report versus a "here's a gap in our runbooks" note — the same finding, three audiences.

## 4. Agent-caught-bug story (optional — fill in only if you also worked through
   `training/agentic/` on a project where you built that exercise; Perch is DRILL tier and
   doesn't have one. Use a LAB-tier project's agentic exercise for this story instead, or skip
   this slot for Perch specifically.)

## 5. "What would you change at scale" story — from the review's bulk-stage finding

- **Situation**: `POST /applications/bulk-stage` moves up to 100 applications with one `await` per
  application, sequentially, no batching, no partial-failure rollback.
- **Task**: explain, as if to an interviewer probing "what happens if application #47 of 100
  fails?", exactly what state the system is left in.
- **Action**: what you'd actually change — batched writes in one transaction? Keep per-item
  results but make failures non-blocking to the rest of the batch (current behavior — confirm by
  reading the loop) and communicate that clearly in the API response instead of implying
  atomicity?
- **Result**: the trade-off you'd defend under pushback ("why not just wrap it in one transaction
  and roll back everything on any failure?").
