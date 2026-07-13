# Public Trust Boundaries

An unauthenticated route has no trusted actor. Treat every field, request rate, and
identifier as attacker-controlled. Public reads should project an allowlist; public
writes should validate size/shape, recheck current server state, and avoid revealing
whether private or closed objects exist.

Perch exposes only open Job fields. Submission reloads the job and its first stage,
normalizes candidate identity, persists application state, then records a fake
receipt. No browser-provided organization, stage, status, actor, or email-delivery
result becomes authoritative.

Exercise: close a job after the form loads and verify the submission is rejected
with the same public shape as an unknown job.
