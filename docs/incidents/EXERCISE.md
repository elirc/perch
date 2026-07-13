# Incident replay exercise

1. Check out the Sprint 13 RED concurrency commit `28e9576` and run the focused test.
2. Follow the incident runbook: declare, contain simulated writes, preserve output, and assess impact.
3. Check out `96bdcc7`, rerun the test, and compare persisted version outcomes.
4. Use the restore runbook to explain when reconciliation is safer than whole-database restoration.
5. Update the postmortem with one newly discovered contributing condition and a verifiable action.

Use only the in-memory demo organization; this exercise performs no external writes.
