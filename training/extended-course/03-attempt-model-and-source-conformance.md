# 03. An executable attempt model and source-conformance review

The [attempt model](labs/attempt_model.py) is a small Python program that makes cache lifetime and partial-write assumptions observable. It deliberately does not import or execute the TypeScript application. Treat its passing assertions as evidence about the model, then compare each modeled mechanism with [CareersService](../../apps/api/src/careers.ts) and the [in-memory recruiting repository](../../packages/db/src/recruiting.ts).

Run it with Python's standard library only. It creates no database, starts no server, installs no packages, and writes no application files. The synthetic email addresses use the reserved example.test domain.

```powershell
python C:/Users/Owner/Desktop/perch/training/extended-course/labs/attempt_model.py
```

The current runner checks fifteen assertions. It prints its scope explicitly and includes the final retry state. A reader should not have to infer from the implementation language that the TypeScript service was not exercised.

## Map the model to the source

The Attempts class has an entries dictionary whose values are asynchronous tasks. Its apply method returns an existing task for a matching composite identity and otherwise starts work, stores the task, and attaches cleanup. This corresponds conceptually to the service's map of promises, but Python task scheduling is not identical to JavaScript promise execution.

The model uses a tuple for organization, job, and key. The application uses an interpolated string with separators. The foundation scenarios use simple identifiers that make the distinction irrelevant to their predictions. Do not generalize the model into a proof that every possible string-key encoding is collision-free. If arbitrary separator-containing identifiers are in scope, analyze the actual encoding and input constraints separately.

The model also removes canceled tasks during cleanup. The selected TypeScript service attaches a catch handler to rejected promises and has no identical Python cancellation state. This extra model behavior is not used to claim application cancellation support. It is a housekeeping choice for the educational runtime and should be excluded from source-conformance conclusions.

The Store class combines several repository steps into one small coroutine so learners can inspect the before-and-after state. It models a job-open decision, candidate creation, application creation, and outbound recording. It omits real request validation, stage lookup, repository interfaces, organization-filtering logic, and the application's identifier generator. Those omissions are acceptable only because the guide names them and keeps the evidence narrow.

## Observe pending sharing with a gate

The first scenario clears an event before starting the attempt. That event prevents the modeled repository workflow from advancing beyond its initial wait. Two calls with the same identity then return the same task, even though the second call supplies a changed email.

After one event-loop turn, the model checks that only one underlying workflow has begun. It releases the gate, awaits completion, and checks the original normalized email. This sequence separates three claims: shared pending identity, one underlying call, and ignored replacement payload. If you removed the identity assertion but kept only the final row count, you could miss an implementation that creates two tasks but coincidentally deduplicates later writes.

A real TypeScript test should make the same distinctions using controlled repository promises. It should not copy Python's event-loop primitives and assume equivalent scheduling. The transferable idea is the explicit gate and observation point, not the exact helper API.

## Observe fulfilled absence

The second scenario closes the modeled job and awaits a result of None, which stands for the service's fulfilled undefined. It then opens the job and calls again with the same key. The old task is returned, so the changed eligibility is not re-evaluated. A fresh key creates another operation and can succeed.

This scenario is useful because an HTTP client may call the first response an error while the service promise fulfilled normally. Business outcome and promise settlement are different dimensions. A cache cleanup strategy based only on rejection handles one dimension and leaves the other unchanged.

When designing an actual test, preserve the same service instance between calls. Reconstructing the service for the second call clears the map and would test a different condition. Also distinguish a fresh client key from a new process. Both can avoid an existing entry, but they have different product meanings and operational costs.

## Observe partial writes and retry

The final scenario makes outbound recording fail before adding an outbound record. Candidate and application creation have already succeeded. After rejection cleanup, the model checks that the cache entry is gone and the earlier collections still contain one item each.

It then disables the injected failure and retries with the same identity. The new attempt creates a second candidate and second application, then one receipt referencing the second application. The final counts are two, two, and one. The assertion on the receipt's application reference matters: counts alone would not catch a receipt attached to the wrong application.

In the current in-memory repository, createApplication rejects a duplicate combination of organization, candidate identifier, and job identifier. That is not an email-based uniqueness rule. A retry that creates a different candidate identifier can therefore avoid that particular duplicate combination. The model simplifies the repository but captures this relevant distinction by generating a new candidate each time.

Do not claim the existing recordOutbound method actually throws in ordinary execution. The inspected in-memory implementation simply appends to an array. The failure is injected to explore a possible collaborator failure boundary and to design a future persistent implementation safely. Source evidence and hypothetical fault injection serve different purposes.

## Design a source-bound successor test

A successor test can instantiate CareersService with controlled JobRepository and RecruitingRepository doubles. Make stagesForJob return one explicit stage, use deterministic identifier and time functions, and record each repository call. First establish the success trace. Then inject a rejection at outbound recording and assert the exact earlier writes and retry behavior.

Use the repository interfaces to keep the fake signature-compatible. A fake that skips stage lookup or returns a candidate with a different shape can accidentally change the service path. The test should exercise the real service method while making only collaborators controllable.

For the real in-memory repository, a separate test can verify stage ordering and application uniqueness. stagesForJob sorts a copied array by position, so a fixture inserted out of order should return ordered stages. createApplication checks candidate identity within organization and job, so repeated email with different candidate identifiers is a distinct case from repeated candidate identity.

These are proposed next tests, not checks run by the Python model. The course report must retain that distinction even if the proposed test is straightforward. Ease of implementation is not a substitute for execution evidence.

## Independent exercises

Exercise PC03-A: list five differences between the Python model and actual service or repository behavior. For each, explain whether it affects the fifteen current assertions or belongs to a future conformance test.

Exercise PC03-B: remove one observation from the pending-sharing scenario on paper. Explain which incorrect implementation could now pass. Repeat for the outbound relationship assertion.

Exercise PC03-C: specify a real-service test using deterministic identifiers, one stage, and an outbound failure. Name the exact repository methods that must remain faithful to the interface and the state snapshot needed after retry.
