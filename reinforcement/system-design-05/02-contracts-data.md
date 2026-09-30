# Contracts, data ownership, and consistency

The tables are **proposed design contracts** for the worked case. They are not migration files, verified production schemas, or a claim that these exact endpoint paths exist. Compare them with the [source map](README.md) before any implementation.

## Data model

| Entity | Identity / candidate key | Important fields | Owner or purpose |
|---|---|---|---|
| Application | (organization_id, application_id) | job_id, candidate fields, submitted_at, status | Authoritative accepted application |
| SubmissionReceipt | (organization_id, job_id, operation_id) | payload_fingerprint, application_id, result | Deduplicates one logical intent under a declared scope |
| NotificationIntent | intent_id | application_id, attempts, next_attempt_at, delivery_state | Durable asynchronous receipt work |
| RecruiterMembership | (organization_id, actor_id) | capabilities, active_state | Trusted access to private candidate projections |

Distinguish entity identity from operation identity. A record can receive many commands; a retry of one command should not automatically become a new intent. Include scope where it changes meaning. A globally unique-looking ID still needs authorization, and an opaque identifier should not be normalized as if it were human search text.

## Public API examples

| Illustrative endpoint | Input boundary | Accepted outcome | Other outcomes |
|---|---|---|---|
| POST /jobs/{id}/applications | operationId, candidate fields, bounded resume text | 201 created or 200 replayed existing outcome | 409 identity reused with another payload; 422 invalid form |
| GET /application-submissions/{operationId} | Capability/secret appropriate to this public flow | 200 known receipt without exposing unrelated applicants | Unknown or unauthorized outcome follows a non-leaking policy |
| GET /recruiter/candidates | Trusted recruiter scope, query, stable cursor | 200 authorized field projection | 403 unauthorized; 503 unavailable is distinct from empty success |

For one write, add literal examples of omitted, explicit null, zero, wrong-type, stale, and unauthorized input where meaningful. Do not collapse them with a truthiness default. Return an outcome that lets the UI distinguish rejection, accepted-but-not-yet-observed work, and an uncertain response. A timeout does not prove the effect rolled back.

## Query and constraint review

Propose (organization_id, job_id, submitted_at, application_id) for ordered reads and a unique scoped submission identity. Start search with the existing supported datastore query; a separate search index adds indexing delay, deletion propagation, and access-filter synchronization that must be designed.

Write the actual predicate and order before proposing an index. Compare the read improvement with write/storage cost and use representative data when examining a plan. A complete cursor must match the complete order; a cursor alone does not freeze a changing dataset across requests. An index improves access to data, while a constraint or conditional transition enforces a different kind of rule.

## Consistency worksheet

Fill four rows for the design: authoritative mutation, immediate read after that mutation, another user's projection, and asynchronous notification/progress. For each, state the source of truth, acceptable staleness, and recovery action. Do not label the entire system strongly or eventually consistent without naming which operation the statement concerns.

The invariant to protect is **A retry of one accepted application intent does not create a second application, and private candidate data is released only through authorized recruiter reads.**. Identify the exact write predicate, transaction, or durable identity that enforces it. If the rule spans several records, explain why concurrent operations cannot each pass an earlier check and then commit an invalid combination. A transaction boundary and an isolation choice must be examined together.

## Compatibility, retention, and deletion

When adding a field or outcome, describe what an older client or stored object does. A safe proposal can expand readers first, backfill deliberately, and later require the new writer contract; the exact sequence depends on the repository. Do not call a schema sketch a completed migration.

Choose retention separately for authoritative records, command receipts, work intents, audit history, private source material, and cache entries. Expiring a receipt too early can change retry behavior. Keeping every private payload forever can create unnecessary exposure and operating cost. Record the product decision and recovery consequence rather than inventing a universal retention period.
