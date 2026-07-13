# Performance budgets

A performance claim needs a workload and boundary. Perch budgets candidate lists to at most 100 rows, uses a compound `(organizationId, createdAt, id)` index for cursor order, and computes the funnel in two repository reads. The target for a seeded 10,000-candidate local dataset is p95 under 250 ms and a response under 100 KiB; results must be labeled local, not production.
