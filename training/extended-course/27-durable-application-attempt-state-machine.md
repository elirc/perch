# 27. Durable application attempt state machine

This is a proposed design studio grounded in [CareersService](../../apps/api/src/careers.ts), [the recruiting repository](../../packages/db/src/recruiting.ts), and [CareersPage](../../apps/web/src/CareersPage.tsx). The current promise map is process-local and retains fulfilled outcomes. The studio asks how to preserve retry meaning across restarts, partial writes, and changed payloads without pretending those guarantees already exist.

## Define the command before its storage

A public application command includes organization, job, applicant payload, and a client attempt identity. Decide which normalized payload fields participate in identity comparison. Email case normalization, whitespace trimming, default source, and resume text can all affect a fingerprint policy.

A fingerprint should not become a substitute for storing a clear command contract. Two syntactically different requests can be equivalent after normalization, while two requests with the same email can represent different intended applications. State exactly which differences cause a conflict and which replay the original outcome.

The client should retain one identity for retries of the same intent and create a new one for an explicit new submission. The current component-level ref and server composite key provide starting evidence, but a durable design must coordinate their lifetimes deliberately.

## Proposed attempt states

Use states such as claimed, validating, accepted, completed, rejected, and needs-review only if each has a precise persistence meaning. A simpler transaction can combine claim, eligibility validation, candidate creation, application creation, outbound record, and completed result into one local commit. A longer workflow may need intermediate durable states.

For each state, define what a replay returns. A completed attempt can return its application identifier. A known rejected attempt can return the same rejection under a chosen retention policy. A pending attempt can return a retry-after or status location. Needs-review should not masquerade as safe automatic retry if the outcome is uncertain.

Do not store a JavaScript Promise as durable state. Persist identifiers, normalized payload identity, state, timestamps, and outcome data that another process can interpret. The current map's promise sharing is a runtime optimization, not a persistence format.

## Atomic claim acquisition

Two requests with the same identity can arrive at different processes. A shared store needs an atomic uniqueness or compare operation so only one command claim becomes authoritative. A read-then-insert sequence without a conflict rule can race.

When a duplicate claim is found, compare the payload fingerprint under the declared normalization. If it differs, return a conflict rather than silently replaying another applicant's result. If it matches, return or wait for the existing outcome according to the API contract.

The response should avoid exposing unrelated application details through a guessed key. Scope the key to organization and job and consider what proof the public caller has to retrieve an outcome. The course uses synthetic identities and does not prescribe a complete public authentication mechanism.

## Candidate, application, and outbound record

A proposed local transaction can create all three records and mark the attempt complete together. Then a crash before commit leaves none accepted, while a crash after commit before response leaves a replayable outcome. This directly addresses the partial-write scenario from the foundation model.

If candidate identity is shared across applications, candidate creation may need a different policy from always creating a new candidate. Do not solve duplicates by imposing email uniqueness without considering existing recruiting records and merge semantics. The transaction design should use the chosen candidate identity contract.

Outbound delivery remains asynchronous even if its record commits atomically. The application can be accepted while email delivery is pending or failed. The response should state that boundary accurately and provide a separate delivery status only if the product requires it.

## Eligibility can change during an attempt

A job can close or its pipeline can change between the initial read and commit. The design should define which snapshot of eligibility governs acceptance. A transaction can recheck job status and initial-stage identity at commit, or a command can carry an expected configuration version.

If the job closes after a completed application, replay should normally return the existing accepted outcome rather than retroactively reject it, unless the product defines a different policy. That distinction separates current eligibility from historical command outcome.

A known absence outcome can be cached or not cached. The current service retains fulfilled undefined. A durable proposal should explicitly decide whether reopening the job permits the same key to retry or requires a new attempt. Do not leave this behavior as an accidental consequence of promise settlement type.

## Crash windows and recovery

Enumerate crashes before claim, after claim before work, during local transaction, after commit before response, and after outbound delivery before delivery-status update. Each window has different recovery evidence. A lease or recovery worker can reclaim abandoned pending attempts, but it must not repeat a completed transaction blindly.

A claim lease needs an owner generation or another stale-owner rule. Expiry alone does not prove the old process stopped. If two workers can resume the same attempt, conditional state transitions and unique outcome identities should prevent both from committing separate applications.

A deterministic educational model can simulate crashes by stopping after named state transitions and reconstructing a new worker from persisted model data. It should not rely on actual process crashes or real candidate data to teach the protocol.

## Retention and expiration are user-visible policies

Attempt records cannot necessarily live forever, but expiring them changes retry behavior. If the application remains while the replay record disappears, a delayed client retry with the old key can look like a new command. Define a retention window and a reconciliation behavior for expired identities.

One proposal retains a compact completed-key record longer than detailed request payloads. Another requires a new explicit attempt after expiration and warns the client that the old outcome must be checked. The right choice depends on product requirements; the course asks for a coherent contract rather than a universal duration.

Do not keep resume text or other sensitive payload content in an idempotency log merely because it is convenient. A normalized fingerprint plus minimal outcome data may reduce duplication, but the design must still support debugging and legitimate audit needs under the chosen retention policy.

## Independent exercises

Exercise PC27-A: define normalized payload identity and replay behavior for changed email case, changed resume text, and a reopened job. Distinguish retry from a new application intent.

Exercise PC27-B: draw atomic claim and local transaction boundaries for candidate, application, outbound record, and completed outcome. Include two concurrent processes using the same key.

Exercise PC27-C: complete the five-crash recovery matrix and a retention policy. State the stale-owner rule and the evidence required before automatic replay is safe.
