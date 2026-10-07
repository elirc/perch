# Incident 002 — real candidates can't submit the careers application form

> **Availability:** the incident branch named below is not present in this repository (only `main` exists locally and on the remote), and `apps/web/src/careers-validation.ts` and its test are not on `main`. See the availability note at the end of `training/README.md` for how to work this incident without the branch.

**Branch**: `training/incidents/002-careers-email-validation-drift` (based on `main` @ `1cfb059`)
**Component**: `apps/web` (public careers page) / `apps/api` + `packages/shared` (contrast only —
not touched by this incident)

## Alert / symptom

A support ticket, forwarded from the talent team:

> "A candidate emailed us saying the 'Submit application' button on the careers page just
> shows 'Enter a valid email address' no matter what she types, and she's sure her email is
> right — it's `priya+careers@gmail.com`, she uses the +careers tag on every job application
> so she can filter her inbox. We tried it ourselves with a similar address and got the same
> error. Nothing in the network tab even fires — it just won't submit."

No error in API logs, no spike in 4xx/5xx on `/careers/:organizationId/jobs/:jobId/applications`
around the time of the reports — the requests never reach the API at all.

## What shipped recently

```
feat(web): validate careers application email client-side

Give candidates instant feedback on a malformed email instead of a
round trip to the API. Blocks submit until the address looks valid.
```

Diff adds `apps/web/src/careers-validation.ts` and wires it into `apps/web/src/CareersPage.tsx`'s
`submit` handler.

## Your job

1. Read `apps/web/src/careers-validation.ts`'s `EMAIL_PATTERN` character by character. What
   characters does it allow in the part of the address before the `@`?
2. Compare it against what the **API actually accepts** — read `createCandidate` in
   `packages/shared/src/recruiting.ts` (this file is unchanged by the incident; it's the ground
   truth the client should be matching). What's the real server-side rule?
3. Name the specific class of email address this breaks, and explain why it's common enough for
   a candidate to hit it on the first try (not a one-in-a-million edge case).
4. Decide: should the client validation be loosened to match the server, removed entirely (let
   the server be the only source of truth and just surface its error), or something else? Justify
   your choice against the ticket — "give instant feedback" was a real, reasonable goal; the fix
   shouldn't throw that away for no reason.
5. Write the fix, and explain what a regression test for "client rule must not be stricter than
   server rule" should assert so this class of drift can't silently reappear.

No hints beyond this file. Sealed answer: `training/_answers/002-careers-email-validation-drift.md`.

`BUILD: UNVERIFIED (no deps installed — verify by reading the regex against
packages/shared/src/recruiting.ts's actual rule, not by running the app).`
