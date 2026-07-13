# ADR-0015: Operational evidence before production claims

## Status
Accepted

## Decision
Perch ships an architecture map, immutable build/deploy story, migration and rollback boundaries, backup/restore targets, incident roles, smoke probes, and a simulated postmortem. Release evidence includes exact CI runs and seed/dev proof.

The repository does not claim a real cloud deployment, measured RPO/RTO, penetration test, or production load. Those require environment-specific exercises whose evidence can be attached to these runbooks.
