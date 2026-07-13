# Simulated incident: divergent candidate stage history

**Status:** exercise complete · **Severity:** SEV-2 · **No real candidate data involved**

## Summary and impact

Two recruiters moved one application from the same version at nearly the same time. Both requests returned success, but the second write replaced the first application state while both history intents appeared valid. In the simulated window, one candidate timeline was contradictory for seven minutes; no cross-tenant exposure occurred.

## Timeline (Pacific)

- 10:00 — Exercise inject sends concurrent Screen and Rejected commands.
- 10:01 — Integrity monitor detects two transitions from version 0.
- 10:02 — Incident declared; stage writes paused for the demo organization.
- 10:04 — Team reproduces the lost update with the Sprint 13 RED test.
- 10:06 — Version compare-and-set build deployed to the exercise environment.
- 10:07 — GREEN concurrency test and timeline probes pass; writes resume.
- 10:15 — Candidate history reconciled from operator intent and audit evidence.

## Causal analysis

The repository treated a fully formed next state as unconditional authority to write. The service had read a version, but the write boundary did not compare that observation with current state.

Contributing conditions:

- Review focused on transition legality and audit shape, not interleavings.
- In-memory happy-path tests executed commands sequentially.
- The API returned success without conflict semantics.
- No invariant monitored “more than one transition from the same version.”

## What went well

The append-only activity shape preserved actor intent, the deterministic RED test reproduced the race quickly, and the repository boundary allowed a narrow fix.

## Actions

| Action | Owner | Due | Verification |
| --- | --- | --- | --- |
| Keep compare-and-set at every stage write | Recruiting platform | complete | concurrency test |
| Return and document conflict behavior | API owner | 2026-07-19 | route contract test |
| Monitor duplicate source versions | Operations | 2026-07-26 | exercise alert |
| Add interleaving review prompt | Curriculum owner | complete | retrospective checklist |

This is a blameless analysis: the earlier design and review system made the unsafe assumption easy to accept. Actions change those conditions rather than assigning fault to an individual.
