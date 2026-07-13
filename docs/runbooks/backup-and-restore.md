# Backup and restore runbook

## Backup contract

Production Postgres requires encrypted daily full backups, point-in-time logs, 30-day retention, quarterly restore drills, and separate access control. Target RPO: 15 minutes. Target RTO: 60 minutes. These are design targets, not measured cloud guarantees.

## Restore drill

1. Declare the restore timestamp and create an isolated staging database.
2. Verify backup checksum and restore the full snapshot.
3. Replay logs only through the declared timestamp.
4. Run schema compatibility and row-count checks for organizations, candidates, applications, stage history, interviews, scorecards, offers, and outbound intents.
5. Start the candidate version/concurrency and object-authorization smoke tests against staging.
6. Have a second operator verify tenant counts and a sampled application timeline.
7. Record elapsed time, data gap, commands, evidence, and deviations.

Never overwrite the only production database during a drill. Promotion requires incident commander and data owner approval.
