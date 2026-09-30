# Review guide: durability, repositories, authorization, and capstones

Use these answers after completing chapters twenty-six through thirty-three. Designs are proposals unless explicitly identified as executed source behavior. The goal is a defensible contract, not a collection of impressive but unsupported guarantees.

## PC26-A: eighteen transport assertions

The transport runner separates request construction, response interpretation, and pure projection. Request cases inspect selected URLs, authorization headers, methods, payload fields, fixed movement reason, and omission of undefined beforeId during serialization. Response cases show the helper's page.items projection, generic checked errors, propagation of a rejected network Error, and acceptance of malformed successful data without runtime validation. Grouping is a pure projection case: an application whose stage is unknown is not included in the known stage groups.

These checks do not render React, execute query invalidation, schedule state updates, exercise focus, or prove browser authentication. Fake fetch records what the imported helper asks for and returns deliberately controlled values. A test that captures a Bearer header establishes helper construction, not acceptance by the actual server.

For assessment, map each assertion to its exact observation rather than count every line as independent end-to-end coverage. A single helper call may support several narrow assertions. Retain source hashes so a later run can say which implementation was exercised. Native type stripping permits selected runtime execution but is not a TypeScript static type check.

## PC26-B: success validation and unknown outcomes

Choose one family, such as candidate search. A proposed validator checks that the response envelope contains an array of candidate-shaped records and valid pagination metadata before exposing it to the component. If the contract intentionally returns only items, document the lost metadata and avoid describing it as a complete directory. Invalid success JSON becomes a response-contract failure, not an empty successful result.

A structured failure can include sanitized category, HTTP status when present, operation identity, and whether the mutation outcome is known. Do not place raw server bodies or candidate details into global logs. For network interruption after a mutation, the client often cannot know whether persistence happened; preserve that uncertainty rather than map it to rejected business input.

The caller then chooses recovery from the category: correct invalid fields, reauthenticate, refresh a conflicting version, or reconcile an unknown operation. A generic catch returning an empty array destroys those distinctions. It may keep rendering alive while causing the user to repeat a command or believe records disappeared.

## PC26-C: semantic mutations and component scope

A disposable mutation that removes the fixed movement reason should fail the payload assertion. A mutation that returns the entire candidate page instead of page.items should fail the projection assertion. These are expected mutation outcomes, not claims that such mutants were executed in the current runner.

For a component fixture, hold a move promise unresolved, change the selected job, then complete the original operation. Verify that the submitted job's cache is invalidated and the newly selected job's draft or focus is preserved. This behavior lies outside transport construction, so it requires a React/query-client harness or equivalent interaction test.

Keep an explicit ledger of baseline executed, mutation proposed, and component proposed. A mutation that fails to import does not prove the business assertion detected it. A successful mutation experiment must compile or load, reach the targeted behavior, and fail the intended oracle rather than an unrelated syntax check.

## PC27-A: payload-bound intent

Normalize email under the same deliberate rule used for accepted candidates, so harmless case differences can be recognized consistently. Decide separately whether whitespace or casing in names and resume text is semantically meaningful. A payload fingerprint should represent the normalized command contract, not arbitrary JSON serialization order.

Reusing a key with a different resume should normally produce an explicit intent mismatch in a proposed durable protocol, not silently return the earlier result or overwrite it. Reopening a job is a change in server eligibility, not proof that an old unavailable attempt should be retried automatically. Define whether that outcome expires or requires a new intent.

A retry asks for completion or the outcome of the same intended application. A new intent represents a deliberate new submission. Stable identity after uncertainty prevents duplicate effects; new identity after an agreed change prevents replaying an unrelated result. The current in-memory map does not implement payload fingerprints or durable availability policy.

## PC27-B: claim and transaction

A durable attempt record can be uniquely keyed by organization, job, and client attempt. Atomic claim ensures two processes cannot both become the authorized owner of the same new attempt. The winner validates the payload fingerprint; the loser observes in-progress or completed state rather than starting another candidate/application chain.

Within a proposed local transaction, create or resolve the candidate according to explicit identity policy, create the application, record outbound intent, and persist the completed outcome. Commit them together so a response loss after commit can be recovered by looking up the attempt. If external delivery is involved, keep it outside this transaction and use durable intent rather than holding a database transaction across a provider call.

The claim and completion protocol must address owner fencing. A worker whose lease expired must not later overwrite a newer owner's result. Checking a lease only before work begins is insufficient. Compare owner token or generation at the commit boundary. These are database and service design requirements, not guarantees established by the Python teaching model.

## PC27-C: crash recovery

Before claim, retry can compete normally. After claim but before business writes, recovery must determine whether the lease is still valid and fence stale ownership. During an uncommitted local transaction, rollback leaves no accepted partial result. After commit but before response, outcome lookup returns the committed identifiers. After external effect but before local delivery completion, the provider outcome may be unknown and requires idempotent provider lookup or reconciliation.

Retention must outlast the supported retry window. Deleting completed attempts too early allows an old client retry to appear new. Retaining full application payloads forever is unnecessary and can create privacy costs; retain the minimal identity, fingerprint, outcome, and audit needed by the policy.

Automatic replay is safe only under stated effect and ownership guarantees. Without them, use a visible unresolved state. An expired lease alone does not prove the previous worker did nothing. The answer should include a stale worker that wakes after reassignment and demonstrate why its commit is rejected without corrupting the newer result.

## PC28-A: independent notification dimensions

Business acceptance means the comment or application was accepted under its contract. An in-app notification is a stored recipient record. External delivery means a provider or recipient channel reached a defined outcome. Read state describes the recipient's acknowledgement in the application. These dimensions can differ without contradiction.

A comment may be accepted with a stored unread notification while no external delivery is configured. A notification can be read in the application before an email arrives. A provider can accept delivery while the notification remains unread. An accepted comment with no resolved recipients can validly create no notification under the current resolver behavior.

Define each user-facing label from its evidence. Avoid one sent boolean that attempts to represent all dimensions. The selected repository appends in-memory comment and notification records; it does not establish durable external delivery. The proposed outbox extends the design and must not be presented as an installed implementation.

## PC28-B: transactional intent and provider uncertainty

Persist the accepted business record and delivery intent in the same local transaction. A worker can later claim that intent and invoke a provider outside the transaction. If the local transaction rolls back, no delivery intent should become available. This prevents a message about a business operation that never committed.

If the provider accepts the message and the worker loses its response, retrying blindly may duplicate delivery. A stable provider idempotency key can help only if the provider actually supports the required semantics and retention. Otherwise reconciliation may require provider lookup or an operator-visible unknown state.

Local uniqueness protects one intent record and local claim history. It does not alone guarantee one external message. The fixture should distinguish provider invocation count, provider accepted-effect count, and locally recorded completion. These counts can differ during failure. A proposed exactly-once claim must state which boundary it concerns and which external assumption makes it possible.

## PC28-C: leases, access changes, and operators

A lease recovery protocol compares owner generation before committing completion, so an expired worker cannot overwrite a new owner's result. Retry scheduling should distinguish transient provider failures from permanent address or policy rejection. Use bounded attempts and explicit unresolved state rather than retry forever without visibility.

Recipient access may change after intent creation. Decide whether delivery rechecks current access, preserves the original authorized snapshot, or redacts sensitive content. The right choice depends on the notification contract. A safe teaching fixture uses synthetic identities and no personal message content in logs.

Operator reconciliation should expose intent identity, timestamps, attempt categories, and known provider references without leaking private candidate data. A manual resolution records who decided and why. It should not merely mark delivered to remove an alert. Include the case where the provider cannot answer; unresolved is then a truthful outcome, not a failure of the exercise.

## PC29-A: returned-value ownership

The in-memory job repository clones at storage and read boundaries, so mutating a returned job should not mutate the stored record. Selected candidate and offer repositories retain references differently. A shared interface that promises detached values should be tested consistently across adapters rather than assumed from one implementation.

Create a job, mutate the original input, read it, mutate the returned value, and read again. Both later reads should match the accepted stored snapshot under a detached-value contract. Repeat with nested values if the model later adds them; shallow copies can pass scalar-only tests while retaining nested aliases.

For repositories whose current behavior aliases values, characterize that behavior without claiming immutability. A proposed repair changes ownership semantics and may affect callers relying on reference identity. The test should distinguish accidental shared mutation from an intentional update command. Domain immutability is not useful if persistence can be changed through an untracked reference.

## PC29-B: adapter parity

Organization-scoped update should reject a job from another organization without changing it. The selected in-memory adapter checks existing organization, while the Prisma-shaped update targets id only; the service's prior scoped lookup is a separate boundary. A parity test should call each adapter directly so service protection does not hide interface inconsistency.

List ordering also needs an explicit contract. One adapter returns map insertion order without an explicit sort, while the Prisma-shaped query requests descending createdAt. Compare identity order under deliberately different insertion and timestamp order. Do not accept count equality as ordering parity.

For conversion, test known statuses, unknown persisted status, valid dates, and invalid timestamp representations according to the adapter contract. A fake client can verify query shape and conversion behavior. A real database fixture remains necessary for constraints, transaction behavior, and actual ordering under ties. The course did not run that integration boundary.

## PC29-C: transaction client propagation

A proposed public-application transaction passes one transaction-scoped repository context through candidate creation, application creation, outbound intent, and attempt completion. A helper that silently uses a global client can escape rollback despite appearing inside a transaction callback. Verify both injected context identity and final stored state after an induced failure.

Application uniqueness, scorecard uniqueness, offer versions, and pipeline configuration versions solve different problems. Application uniqueness concerns organization/candidate/job; scorecard uniqueness concerns interview/interviewer; versions detect stale modification; command identity recovers repeated intent. One generic unique id cannot replace all four contracts.

Fake-client tests establish propagation and query construction. Real adapter tests establish whether the chosen database actually enforces the constraints atomically. Report these evidence levels separately. A passing mock that accepts every write cannot prove rollback or competing transaction behavior.

## PC30-A: guard reachability

Use two synthetic organizations and principals with valid capabilities so the negative fixture reaches object authorization. An interviewer may pass candidate-read capability yet lack assignment to a particular candidate. Compare list, detail, and export identity sets under the intended parity policy. Current source inspection identifies the export parity gap; the course does not claim a live exploit was run.

For stages, use a principal valid for Cedar while requesting a Birch job identifier through Cedar scope. This reaches the relationship-binding question because the selected stage repository is keyed by job rather than organization. For offers, compare application visibility and selected capability checks rather than assume all read routes share the same helper.

A missing-token test only proves the first authentication gate. It cannot establish later organization, object, or relationship checks. The matrix should state the intended first denial and whether the test actually reached it, using a controlled fixture rather than a broad denied-request count.

## PC30-B: safe denials and unchanged state

Choose whether an inaccessible object appears absent or explicitly forbidden, then apply that policy consistently. The response should avoid revealing private field values or unrelated object existence. Capability rejection and malformed input may have different public categories, but their details should remain bounded.

For a mutation denial, compare the full persisted aggregate and related audit or notification records before and after. Checking only a 403 can miss a write that occurred before the response. For an indirect projection such as CSV, compare the exported identity set and sensitive columns rather than only status or row count.

Existence concealment is a contract choice requiring agreement, not a universal reason to return one code for every failure. Explain what the client can learn and why. Keep detailed internal diagnostics sanitized and separate from user-facing responses. The exercise should never require real candidate data to prove the boundary.

## PC30-C: changing membership

Create a valid session, observe access under its current membership, then change membership role and make another controlled request. The selected principal lookup consults current membership, so do not assume the role is permanently frozen in the token. A real host test would verify the whole route path; a repository fixture establishes a narrower lookup behavior.

Proposed disposable mutations can remove the object-visibility filter from a projection or replace a scoped lookup with an unscoped one. The intended assertion must fail while the mutant remains runnable. Syntax failure is not authorization-test strength.

Also test client cache handling after account or role change. Server denial does not automatically erase already cached records. Repository scope, route binding, and cached presentation are separate layers. A complete answer identifies a check for each without claiming that one membership lookup proves the browser no longer displays inaccessible content.

## PC31-A: old receipt incident

Record selected job, client attempt, normalized payload identity, server composite key, request start, response, and displayed receipt identity. Use synthetic identifiers. If the same composite key reaches an already completed promise, the returned old receipt is server replay. If the server returns the intended new receipt but the UI displays old cached data, the mechanism is presentation instead.

Recovery differs. Retry of the same unknown application should preserve intent identity. A new application with changed meaning needs a new intent under the agreed policy. Clearing all caches does not repair server identity reuse, and generating a new key does not prove an earlier unknown application was absent.

A useful incident conclusion cites the controlled trace and names what remains unobserved. Avoid declaring a race merely because timing is involved. The selected map can deterministically replay an old promise without simultaneous execution. Distinguishing deterministic identity reuse from concurrency makes the proposed fix much smaller and more testable.

## PC31-B: persistence versus presentation

For competing offer decisions, pause both commands after reading the same snapshot, compute both proposals, then release saves in a controlled order. Inspect stored decisions and command responses. This isolates blind replacement from a browser refresh problem.

For movement followed by refresh failure, allow the move save and success response to complete, then fail the subsequent read. The application may have moved even while the board still shows an old position. Repeating the move as a new intent can then cause conflict or another transition. Present refresh failure separately from command rejection.

Use barriers or deferred promises instead of timing guesses. Record when persistence occurred and when the client observed it. A screenshot establishes presentation at one moment; a repository read establishes stored state under its scope. Neither alone proves the entire causal sequence.

## PC31-C: metrics and unresolved conclusions

Useful sanitized metrics include attempt claims accepted, attempt replays served, payload mismatches rejected, application commits completed, delivery outcomes unknown, and client refresh failures observed. Define exact increment points: for example, application commit counts after transaction success, not before the first write. Avoid labels containing email, resume text, or arbitrary candidate identifiers.

A valid unresolved conclusion might say that the client lost the response after submission, the current evidence does not establish whether persistence completed, and recovery must query the stable attempt identity before creating another intent. It should name the missing observation and proposed next check.

Metrics aggregate events; they do not replace per-operation reconciliation. Ten submitted requests and nine observed responses do not prove one lost application. Retries, rejected validation, and observation gaps can all affect counts. Keep the conclusion narrower than the data.

## PC32-A: merge graph

The difficult fixture contains two candidate identities, overlapping job applications, comments attached directly to candidates, and interviews or offers attached through applications. Draw direct and indirect edges separately. A duplicate J1 application conflict remains even if email and name look identical.

A survivor choice does not determine which application history survives. Preserve stage activity, scorecards, offers, and comments under an explicit policy. A proposal that reassigns all candidate references without examining overlapping applications can create invalid uniqueness or ambiguous histories.

The graph should label organization and current versions. Include an unrelated candidate and job to prove the merge does not alter nearby records. The fixture is a design model, not an installed merge operation. Its value is forcing policy choices before code hides them inside a bulk update.

## PC32-B: atomic merge contract

Specify field precedence individually: survivor name, chosen contact values, union or conflict policy for tags, and explicit treatment of resume text. Record human decisions where automatic precedence would lose meaning. Require expected versions for both candidates and affected application relationships.

Stable command identity supports replay of the same merge result. A changed merge plan should not reuse that identity silently. Cross-organization input, stale versions, or unresolved duplicate applications should deny the operation with every field, relationship, and accepted audit unchanged.

Prefer one local transaction for a bounded merge if the storage model permits it. If not, define an explicit recoverable workflow with durable progress and visible intermediate restrictions. Calling a sequence atomic does not make it so. The answer must show the failure boundary and recovery state rather than rely on a long sequence of awaited calls.

## PC32-C: failure and changed assumptions

Inject failure after the first planned relationship rewrite. Under an atomic design, verify rollback of candidate fields, applications, comments, and audit acceptance. A mutation that omits one relationship family should be detected by graph equality or reachability checks, not only a final candidate count.

For changed assumptions, add an offer to the previously simple duplicate-application case or change one candidate version after preview. The plan should refuse or require renewed review rather than silently reuse obsolete decisions. Score graph completeness, conflict policy, transaction evidence, model quality, and UI recovery using the chapter rubric.

The smallest real adapter test exercises the chosen transaction with a forced failure and actual unique constraints. A pure graph model can establish the algorithm's intended result but not database rollback. Report that missing boundary explicitly before proposing implementation.

## PC33-A: stations one through three

Candidate identity distinguishes records even when email matches. Application identity identifies one candidate/job relationship. Attempt identity identifies client intent under organization and job scope. Delivery identity identifies a notification effect. A bulk idempotencyKey alone proves none of the storage or replay behavior required for durable recovery.

Authorization fixtures need valid authentication and capability to reach object and relationship guards. Compare interviewer projections and cross-organization job binding under synthetic data. Numerical and parser fixtures should include adjacent midpoint exhaustion, NaN pagination, and bare carriage return rather than only ordinary examples.

Rewrite broad claims into bounded statements: the runner characterized shared-function behavior; source inspection identified a route composition; a proposed integration test would establish actual response and persistence behavior. Full credit requires independent expected values and unchanged-state assertions, not merely a list of file names or a passing test count.

## PC33-B: stations four and five

A fulfilled HTTP error differs from network rejection, valid acceptance, and malformed successful JSON. A late response must remain attached to its submitted operation and must not clear a newer draft. Safe recovery depends on known versus unknown outcome rather than whether a promise fulfilled.

Application movement compares predecessor version in the selected repository. Offer save lacks equivalent protection, so pure immutable decisions do not prevent lost updates. Add round identity to reject delayed decisions from a prior approval round, and require review before approving changed terms.

The safe next action after known validation rejection is correction; after stale-version conflict it is refresh and review; after unknown outcome it is lookup or replay of the original intent. Automatically generating new intent for every error is not a universal recovery strategy. Assert accepted history as well as final state.

## PC33-C: stations six and seven

Report answers must preserve the current-rank definition, unknown-stage denominator, and distinction between not loaded and empty. Freshness depends on appropriate invalidation or explicit cache updates, not merely on the command returning success. Declared query counts are not measured database performance.

Durable recovery requires an explicit local transaction, claim ownership, stored outcome, and external-effect assumptions where relevant. Remove provider idempotency from the scenario and the design must acknowledge possible unknown delivery rather than keep an unsupported exactly-once statement.

The maintainer handoff states problem, proposed behavior, affected boundaries, exact executed checks, and remaining integration work. Score seven stations out of twelve plus sixteen handoff points. A packet cannot earn a passing evidence grade while claiming model or type-stripped tests were a full API/browser run. Identify the smallest missing adapter, service, or component fixture instead of requesting an indiscriminate full-system rewrite.
