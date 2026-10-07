# Perch — B02 apprenticeship materials (DRILL tier)

Perch already ships strong self-contained teaching material: the revealed flaw ledger
(`docs/sprints/flaw-ledger.md`, 5 planted flaws with plant/harvest sprint evidence), `docs/incidents/`
(a simulated concurrency incident + `EXERCISE.md`), `docs/accessibility/sprint-14-audit.md`, 16 ADRs
(`ADR-0000` to `ADR-0015`), and 15 `docs/concepts/*.md` pages (14 topics plus `final-concept-map.md`). This batch does not repeat any of that — it adds a **frontend-biased blind review** and
**two new incidents** the learner hasn't seen, since frontend (React rendering/perf, a11y,
client/server validation drift) is a thinner skill than the backend correctness/security work the
existing ledger already drills hard.

## ⚠️ Spoilers — don't open before doing the exercises below

- `docs/sprints/flaw-ledger.md` — answer key for the existing 5 planted flaws. (A root
  `FLAW-LEDGER.local.md` copy is referenced by older notes but is not tracked in this repository.)
- `docs/incidents/2026-07-simulated-stage-history-incident.md` + `docs/incidents/EXERCISE.md` —
  a separate, already-built incident exercise (concurrency, stage-history). Fine to do, just not
  as prep for this batch's review — it will hand you the "stage transition" concurrency answer
  this batch's `TECHNICAL_QUESTIONS.md` Q3 asks you to reason through fresh.
- `docs/security/object-authorization-audit.md`, `docs/security/threat-model.md` — cover the IDOR
  flaw from the ledger; read after, not before, the blind review.

None of this batch's new material duplicates those — it's new bugs (client-side) and a fresh
review pass, not a rehash.

## Suggested order (~2–2.5 hours total)

1. **`review/EXERCISE.md`** (60 min) — blind review of `main`. Write your findings before
   opening anything in `_answers/`.
2. **`_answers/review.md` + `_answers/COMPARE.md`** (20 min) — compare, note the pattern behind
   what you missed.
3. **`incidents/001-search-debounce-timer-leak.md`** (20–25 min) — a real timer-leak bug in a
   *new* `apps/web/src/debounce.ts`, wired into `CandidateSearch.tsx`. Check out branch
   `training/incidents/001-search-debounce-timer-leak`, read the code, diagnose, then open
   `_answers/001-search-debounce-timer-leak.md`.
4. **`incidents/002-careers-email-validation-drift.md`** (20–25 min) — client email validation
   added to the public careers form that's stricter than what the API (`packages/shared`'s
   `createCandidate`) actually accepts, silently blocking real candidates. Branch
   `training/incidents/002-careers-email-validation-drift`.
5. **`interview/TECHNICAL_QUESTIONS.md`** (20 min, answer from memory, then check
   `_answers/TECHNICAL_QUESTIONS.md`) + **`interview/PROJECT_STORIES.md`** (fill in after 1–4,
   not before — these ask "what happened when," not "what would happen").

DRILL tier per `B02_AGENT_BRIEF.md`: Phase 3 (review + incidents) + a small Phase 5 interview
kit only. No ladder (`training/ladder/`), no navigation pack (`training/navigation/`), no
agentic exercise (`training/agentic/`) — Perch is documentation-rich enough as-is; if you want
the full LAB treatment later, say so and it can be upgraded.

## Files in this pack

```
training/
  README.md                                   (this file)
  review/EXERCISE.md
  incidents/001-search-debounce-timer-leak.md
  incidents/002-careers-email-validation-drift.md
  interview/PROJECT_STORIES.md
  interview/TECHNICAL_QUESTIONS.md
  _answers/review.md
  _answers/COMPARE.md
  _answers/001-search-debounce-timer-leak.md
  _answers/002-careers-email-validation-drift.md
  _answers/TECHNICAL_QUESTIONS.md
```

Incident code lives on branches `training/incidents/001-search-debounce-timer-leak` and
`training/incidents/002-careers-email-validation-drift`, based on `main` @ `1cfb059`. `main` is
untouched except for this `training/` directory.


## Extended current-source course

[Open the extended course](extended-course/README.md) for a progressive route with prediction exercises, separate solutions, an independent capstone, and bounded labs. The larger expansion remains in progress; the available route states its current scope.


The [extended current-source course](extended-course/README.md) is complete: 34 main chapters, separate reviews, independent capstones, an evidence workbook, and bounded educational runners. See its route for executed-check scope and proposed implementation boundaries.

## Availability note (checked against this clone)

The two incident exercises depend on branches that are **not in this repository**: `git branch -a`
on a fresh clone shows only `main`, and the remote advertises only `refs/heads/main`. The files the
incidents ask you to read — `apps/web/src/debounce.ts`, `apps/web/src/debounce.test.ts`,
`apps/web/src/careers-validation.ts`, `apps/web/src/careers-validation.test.ts` — do not exist on
`main` either. Until the branches are pushed, do the incidents as **design reviews**: read the
symptom and the answer file's code excerpts, write your diagnosis from those, and treat
`apps/web/src/CandidateSearch.tsx` and `apps/web/src/CareersPage.tsx` on `main` as the
pre-incident baseline. The blind review (`review/EXERCISE.md`) and the interview kit work
unchanged on `main`.
