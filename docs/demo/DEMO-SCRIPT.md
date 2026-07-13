# Perch demo script

## Start from a clean checkout

```bash
pnpm install --frozen-lockfile
pnpm seed
pnpm dev
```

Open `http://localhost:5173`. The API health endpoint is `http://127.0.0.1:3001/health`.

## Ten-minute journey

1. View the public Senior Product Engineer role and submit with a retry-safe application key.
2. Sign in as `recruiter@perch.test` to organization `demo`.
3. Inspect `demo-candidate`, search by `typescript`, and view `demo-application` on the pipeline.
4. Schedule or inspect `demo-interview`, then explain private write-once scorecards.
5. Add a candidate comment, inspect mention intent, and discuss the outbox boundary.
6. Draft an offer with ordered approvers and show legal state transitions.
7. Open the funnel report for `demo-job` and identify its cohort denominator.
8. Revisit Sprints 11–13 to show RED→GREEN IDOR, pagination, race, replay, and CSV evidence.

All email, calendar, e-sign, and delivery effects are intentionally fake intent records.
