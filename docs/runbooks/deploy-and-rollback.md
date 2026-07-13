# Deploy and rollback runbook

## Preconditions

- Green `quality` and `secrets` jobs for the exact commit.
- Reviewed Prisma migration plan and a tested backup.
- Release owner, incident channel, and rollback decision-maker named.

## Deploy

1. Build immutable API and web artifacts with Node 20 and the lockfile.
2. Apply backward-compatible database migrations before new code depends on them.
3. Deploy API, probe `/health`, then deploy web assets.
4. Smoke-test public jobs, recruiter sign-in, candidate list, one read-only report, and fake delivery intent.
5. Record commit, migration, artifact digest, timestamps, and operator.

## Roll back

Roll application artifacts back to the last known-good digest. Do not blindly reverse a data migration. If the new code wrote incompatible data, stop writes, follow the restore runbook, and make the recovery decision explicit. Rollback is complete only after health and workflow probes pass.
