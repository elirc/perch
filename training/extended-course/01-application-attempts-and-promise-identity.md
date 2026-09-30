# 01. Application attempts, promise identity, and process memory

The public careers path is a useful place to begin because a short method coordinates several different kinds of state. Read [CareersService](../../apps/api/src/careers.ts), then read the route validation in [app.ts](../../apps/api/src/app.ts). The first file describes service behavior for values it receives; the second describes how one HTTP route obtains those values. Keep those boundaries distinct throughout the course.

This chapter studies the current source. It does not assume the historical incident branches are present in the working application. Its exercises are source predictions, and the separate educational model illustrates a mechanism without executing the TypeScript service. Later integration proposals must establish their own evidence.

## Begin with the identity of an attempt

The service builds a map key from organization identity, job identity, and the submitted idempotency key. The map's values are promises. It does not store only finished application identifiers. This choice allows a second caller to find an attempt while the first caller is still waiting for repository operations.

Imagine organization Cedar, job Analyst, and client key attempt-001. The first call finds no entry, invokes applyOnce, places the returned promise in the map, attaches rejection cleanup, and returns the attempt. A second call with the same composite key finds the existing promise and returns it. Under this service instance, both callers observe the same operation's eventual outcome rather than starting two separate applyOnce operations.

Write down three identities separately: the client key, the composite map key, and the created application identifier. A client can reuse a key; the service scopes that reuse by organization and job. The application identifier is generated only inside the operation that creates an application. Conflating these identities makes it difficult to explain why the same textual client key on another job can start another attempt.

The candidate payload is not part of the map key. If a second request uses the same organization, job, and key but changes the candidate email, the service returns the existing attempt. It does not compare the two payloads and report a conflict in this method. That is an observed source property, not necessarily the desired product contract. A future design could reject a reused key with a different normalized payload, but that would need a stable fingerprint definition and a policy for normalization changes.

## Trace the pending interval

Use a gate in a repository double to pause the first job lookup. Start one application call, then start another call with the same key before releasing the gate. Predict one underlying lookup sequence and one candidate creation sequence, subject to the operation reaching those steps successfully. The map is populated before the second call can discover the pending attempt through a later invocation.

The lesson is not that JavaScript makes every workflow atomic. The narrow sharing mechanism depends on synchronous map lookup and insertion around the returned promise. Repository awaits inside applyOnce create opportunities for other work to run. Those other operations may change job state, stage state, or unrelated data. Sharing an attempt does not create a transaction across those repositories.

Avoid a test that starts the calls one after another only after the first has finished. Such a test can demonstrate completed-result reuse but cannot prove pending-attempt sharing. A gate lets you establish the relevant interval without relying on arbitrary sleeps. In an actual TypeScript test, inspect call counts while the first lookup is paused and inspect returned promise identity at the public apply boundary where appropriate.

## Fulfillment has two meanings here

The operation may fulfill with an application result or with undefined. The latter occurs when the selected job is not publishable or no first stage is found. Both are fulfilled promises. The cleanup attached to attempt is a catch handler, so it runs on rejection rather than every unsuccessful business outcome.

Consequently, a fulfilled undefined stays in the map under the selected implementation. Suppose a request arrives while the job is closed, receives no application result, and the job later becomes open. Reusing the same key on the same service instance can return the earlier undefined. A fresh key can initiate a new lookup. A fresh service instance also has a fresh map, but process restart is not a sound user-facing recovery protocol by itself.

The HTTP route translates a missing result into its selected not-found response. That translation does not change the promise from fulfilled to rejected inside the service. A test that uses only thrown exceptions as failures will miss this distinction. Model result categories explicitly: fulfilled application, fulfilled absence, and rejected operation.

Successful results also remain cached. No expiration, maximum size, or successful-entry deletion appears in the selected service file. This supports a bounded source claim about retention. It does not establish an observed production memory incident, which would require workload, lifecycle, and memory evidence. Keep an estimated growth calculation separate from a measured memory profile.

## Rejection enables another operation

If applyOnce rejects, the attached handler deletes the key. A later call can therefore begin another operation. That is useful after a transient repository failure, but it does not imply the first attempt changed nothing. The next chapter follows the candidate, application, and outbound writes to show why retry policy and write atomicity must be considered together.

There is also a timing detail worth recording in a test plan. Promise callbacks execute according to asynchronous scheduling. A deterministic test should await the rejected attempt and the relevant cleanup progression rather than assert deletion immediately after constructing a failing promise. The educational model exposes a deliberate drain point so its assertions do not depend on an accidental scheduling order. A TypeScript test should use the actual promise semantics and service observations rather than assume the Python model proves them.

For a retry that succeeds after an outbound-recording failure, ask whether the original candidate and application still exist. The map records attempts, not compensating actions. Deleting a cache entry does not delete repository rows. This is the central separation between deduplicating concurrent calls and guaranteeing a single durable business outcome.

## Bound the scope of the guarantee

The map belongs to one CareersService instance. In the selected app builder, the service is constructed and used by the routes. Two separately constructed services have separate maps. Two processes likewise do not share this JavaScript object merely because they serve the same URL. A durable idempotency design would need a shared persistence boundary and a conflict protocol.

Do not jump from this observation to an unqualified recommendation to add a distributed cache. A cache alone still leaves questions about claim acquisition, payload identity, write completion, expiration, replay, and crash recovery. Start with a product contract: what does a repeated request mean, how long should it replay, and what outcome should be returned after partial work? Only then choose the persistence mechanism.

The current implementation is especially teachable because its guarantee is small enough to state precisely. Within one service instance, a present composite key returns its stored promise. Rejection schedules deletion. Fulfillment does not. Everything beyond that statement needs additional source or runtime evidence.

## Independent predictions

Exercise PC01-A: draw two timelines for the same key. In the first, call B arrives while call A is pending. In the second, B arrives after A fulfills undefined and the job has since opened. Predict the number of applyOnce operations and identify which external change is not re-read.

Exercise PC01-B: design four identity cases using two organizations, two jobs, and one repeated client key. Add a same-key, changed-email case. State which values decide sharing and which values do not participate in the current map key.

Exercise PC01-C: propose a durable replay contract with an explicit lifetime and payload-mismatch policy. Name one crash window that the in-memory map does not solve. Do not present your proposal as current application behavior.

Complete your predictions before opening the separate solution guide. The next chapter follows the writes inside one shared attempt, where a single promise can still represent a partially completed business operation.
