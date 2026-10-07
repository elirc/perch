# Incident 001 — candidate search hammering the API after the debounce deploy

> **Availability:** the incident branch named below is not present in this repository (only `main` exists locally and on the remote), and `apps/web/src/debounce.ts` and `apps/web/src/debounce.test.ts` are not on `main`. See the availability note at the end of `training/README.md` for how to work this incident without the branch.

**Branch**: `training/incidents/001-search-debounce-timer-leak` (based on `main` @ `1cfb059`)
**Component**: `apps/web` (candidate search)

## Alert / symptom

On-call gets paged from the API gateway dashboard:

> `GET /organizations/{orgId}/candidates` request rate is up ~4x during business hours
> compared to last week's baseline. No corresponding increase in signed-in users or
> traffic from the careers page. p95 latency on the endpoint itself is unchanged — it's
> pure volume, not slowness.

A recruiter separately files a ticket:

> "Candidate search feels laggy when I type — like it's catching up after I stop typing,
> and sometimes I see a name flash in the results list for a second before it disappears."

## What shipped yesterday

```
feat(web): debounce candidate search input

Recruiters were hammering /candidates on every keystroke while typing
a search term. Debounce the query so we only fetch once typing pauses.
```

Diff touches `apps/web/src/CandidateSearch.tsx` and adds `apps/web/src/debounce.ts`.
The PR description and the one existing unit test file both looked reasonable at review
time; this shipped as a routine perf fix.

## Your job

1. Read `apps/web/src/debounce.ts` and `apps/web/src/CandidateSearch.tsx` on this branch.
   Don't assume "we added a debounce" means "keystrokes are now debounced" — trace what
   actually happens to a fast typist's five keystrokes, one at a time.
2. Explain the request-volume symptom in terms of what `debounce()` actually does versus
   what a correct debounce needs to do.
3. Explain the recruiter's "name flashes and disappears" symptom — it's a direct
   consequence of the same root cause, not a separate bug.
4. Write the fix as a small diff (don't rewrite the file).
5. Turn `apps/web/src/debounce.test.ts` red-to-green: it already encodes the expected
   behavior (a burst of keystrokes should collapse to one trailing call). Run it in your
   head first — what does it assert, and why does the current code fail it?

No hints beyond this file. Sealed answer: `training/_answers/001-search-debounce-timer-leak.md`.

`BUILD: UNVERIFIED (no deps installed — apps/web has no node_modules on this machine; verify
by reading `apps/web/src/debounce.ts` + `debounce.test.ts` and reasoning about `setTimeout`
semantics, not by running `pnpm test`).`
