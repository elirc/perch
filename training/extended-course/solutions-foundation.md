# Foundation solutions and review notes

Open this guide after recording independent predictions. These answers distinguish source-derived behavior from the executed Python educational model. They do not claim that the TypeScript service, database integration, or HTTP host was run.

## PC01-A: pending and fulfilled-absence timelines

While call A is pending, call B with the same organization, job, and client key finds the stored promise and returns it. One applyOnce operation supplies both outcomes. If A instead fulfills undefined and the job later opens, B still finds the fulfilled promise because the catch-based cleanup did not run. The job and stage reads are not repeated for that replay.

A fresh key starts another operation on the same instance. A fresh instance also lacks the old entry, but rebuilding the service is not a reasonable substitute for a defined retry contract. The important distinction is fulfilled absence versus rejection, not whether a user-facing response is colloquially described as an error.

## PC01-B: identity cases

Keep organization and job fixed while reusing the client key to obtain sharing. Change the organization while holding the other strings fixed to obtain a different composite key. Change the job instead for another distinct key. Change both for another distinct identity. Within the same composite key, changing email does not alter the key and therefore does not initiate a new operation while an entry exists.

The application uses string interpolation with separators. The foundation examples assume ordinary identifiers without ambiguous separator arrangements. A comprehensive key-encoding analysis would inspect input constraints rather than use the tuple-based educational model as proof about arbitrary strings.

## PC01-C: durable proposal

One defensible contract stores an organization-and-job-scoped key, normalized payload fingerprint, state, and eventual application identifier in durable storage. A replay with the same fingerprint returns the existing outcome; a mismatched payload receives an explicit conflict. A pending attempt needs a recovery owner and a timeout or lease policy so a crash does not leave it permanently unusable.

The application write and successful attempt result must have a coherent commit relationship. Otherwise the system can replay success for missing data or create duplicate data after an uncertain response. This is a proposal; the current map contains promises and has no durable claim or expiration record in the inspected file.

## PC02-A: failure table

A job-lookup rejection prevents all subsequent steps. A stage-lookup rejection occurs after the job lookup and prevents candidate creation even when the job would otherwise be ineligible. A candidate failure before its write leaves later application and outbound calls unexecuted. An application failure before its write can leave the earlier candidate. An outbound failure before its write can leave both candidate and application.

If any fake rejects after performing its write, include that write in the expected state. A method's rejected promise alone does not specify rollback. The test fixture must state its fault timing, and a real repository claim requires inspection or execution of that implementation.

## PC02-B: retry relationships

With sequential identifiers, the first attempt creates C1 and A1, then fails before recording outbound. Rejection cleanup permits the second attempt, which creates C2 and A2 and records a receipt for A2. The chosen model ends with two candidates, two applications, and one receipt. The actual in-memory repository's duplicate-application check keys on candidate identifier, organization, and job, so different candidate identifiers are not the same duplicate combination.

This does not mean the ordinary in-memory outbound append is known to fail. The fault is injected to expose the workflow's assumptions. Concurrent promise sharing avoids duplicate underlying work for one present key; it does not undo completed writes after that work rejects.

## PC02-C: validation and repair

The public route validates the request with its schema, including email validation and field bounds. Direct service calls do not automatically pass through that schema. Shared candidate construction trims and lowercases email, requires an at-sign and a nonempty trimmed name, and normalizes tags. Receipt construction normalizes its recipient. These boundaries overlap but are not identical.

An atomic proposal can require candidate, application, and outbound record to commit together with the attempt outcome. A recoverable proposal can allow a pending application with explicit receipt retry state. Either must define what a caller should do after an unknown response and what an operator can inspect. Merely saying add a transaction does not specify the idempotency result or delivery boundary.

## PC03-A: model differences

The model uses Python tasks rather than JavaScript promises, tuple keys rather than interpolated strings, a combined store rather than repository interfaces, a simplified open flag rather than publishableJob plus stage lookup, and synthetic sequential identifiers rather than injected application generators. Its cleanup also handles Python task cancellation, which is not a demonstrated TypeScript cancellation feature.

These differences do not invalidate the model's fifteen assertions about its declared mechanism. They do limit transfer of the result. Actual scheduling, string encoding, schema validation, stage ordering, and repository behavior require source-conformance or real-service tests. A good answer maps each claimed correspondence and each omission rather than treating the model as a black-box substitute.

## PC03-B: missing observations

Without task identity, two separate tasks could theoretically produce the same final rows through a later deduplication mechanism and satisfy a weak final-count test. Without the underlying-call count while gated, a sharing assertion alone may not reveal side work performed before returning the shared task. Both observations strengthen the intended pending-sharing experiment.

Without checking the receipt's application reference, the retry case could pass its collection counts while attaching the receipt to A1 rather than A2. Relationships are part of correctness. Counts are useful summaries but not sufficient oracles for a workflow that connects multiple records.

## PC03-C: actual-service test plan

Supply a JobRepository whose findById returns one open job for the chosen organization and job. Supply RecruitingRepository methods that return one initial stage, record candidate and application writes, and reject outbound recording before appending. Use deterministic id and now functions so exact relationships and call order are assertable.

Keep the same CareersService instance across the failed attempt and retry. Await the failure and cleanup progression, then allow outbound recording to succeed. Compare candidate identifiers, application candidate references, and outbound application references. A separate repository test can establish the real in-memory uniqueness and stage-order contracts. The Python model does not execute any of those TypeScript methods.

## Capstone review guidance

Strong submissions choose a coherent recovery contract and make the unknown-response case explicit. They recognize that a successful repository call, a committed transaction, a recorded outbound message, and a delivered email are different evidence boundaries. They also explain how a reused key with changed payload should behave instead of silently accepting whichever request happens to arrive first.

The best review question changes one failure point and asks the learner to recompute the state. If the design depends on hidden rollback or unspecified repository behavior, that question exposes the gap quickly. Use the gap to refine the contract before choosing a persistence technology or broad implementation plan.
