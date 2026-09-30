# 02. Write order, partial failure, and validation boundaries

Read [CareersService](../../apps/api/src/careers.ts), [shared recruiting functions](../../packages/shared/src/recruiting.ts), [public careers functions](../../packages/shared/src/public-careers.ts), and the public application route in [app.ts](../../apps/api/src/app.ts). Your task is to distinguish request validation, domain construction, repository persistence, and response translation. These are related steps, but they do not all enforce the same rules or fail at the same time.

## Establish the selected application path

applyOnce asks the job repository for the organization-scoped job, derives its public projection if present, and asks the recruiting repository for the job's stages. It selects the first returned stage. Only then does it return undefined when the public projection or first stage is absent.

The stage lookup therefore occurs even when the job is absent or not publishable under this sequence. That does not automatically make the code incorrect. It does mean a stage repository exception can prevent the expected missing-result path from being reached. A source-based prediction must respect evaluation order instead of compressing the first three statements into a generic eligibility check.

The selected service does not sort stages in this method. The meaning of first depends on the repository's returned order. A robust contract review should inspect that repository implementation and its tests before assuming the lowest numeric position always wins. For the foundation exercises, give the fake repository an explicit ordered list and state that order as part of the fixture.

## Follow the three persistence calls

After eligibility, the service constructs and persists a candidate. It uses the candidate returned by the repository when constructing the application, including that candidate's identifier. It then persists an application associated with the selected stage. Finally, it constructs an application receipt using the candidate email and the application identifier, records the outbound item, and returns a success result.

This order supplies natural failure boundaries. If candidate persistence fails before recording anything, later calls do not run. If application persistence fails after candidate creation, a candidate may remain. If outbound recording fails after both earlier writes, a candidate and application may remain. The precise before-versus-after effect of a throwing repository method depends on its implementation or the controlled fake; define that explicitly in a test.

There is no transaction wrapper around these three calls in the selected service. That is a source observation about this method, not proof that every possible repository implementation lacks transactions internally. An integration claim about atomicity must inspect how a transaction is shared across all participating writes. Three individually transactional methods do not by themselves create one transaction around the workflow.

## Predict a failed receipt and retry

Use a fake repository that successfully records candidate C1 and application A1, then rejects outbound recording before adding a receipt. The service attempt rejects. Its map cleanup removes the attempt key. A later same-key call can create candidate C2 and application A2 and then record a receipt for A2 if the fake now allows it.

Your state worksheet should show two candidates, two applications, and one outbound receipt under those assumptions. This is a deliberately specified failure experiment, not a claim that the real application has already produced those counts. The values depend on where the fake throws and whether the real repository adds its own uniqueness or compensating behavior.

Notice how a superficially reassuring assertion can miss the result. Checking only that the second response succeeds says nothing about C1 or A1. Checking only that one receipt exists also misses the extra application. Use a multi-collection before-and-after snapshot with identifiers and relationships, not a single response assertion.

## Validation belongs to a boundary

The public HTTP schema trims the name and constrains its length, uses an email validator, limits optional phone and other fields, supplies a default resume text and source, and bounds the idempotency key. The service receives a typed input object but does not rerun that entire schema. A direct service caller therefore needs its own trust assumptions.

The shared createCandidate function also validates some values. It trims and lowercases email, requires an at-sign, requires a nonempty trimmed name, and normalizes tags in the selected implementation. An at-sign check is a different rule from the route's email validator. Do not describe them as interchangeable simply because both are called email validation.

A malformed address accepted by one boundary and rejected by another is a useful prediction case. The purpose is not to teach a universal email regular expression. It is to identify which entry points invoke which rules and whether the product intends them to be equivalent. Future repair proposals should name a canonical contract and account for existing data and callers.

## Normalization changes what is persisted

The candidate returned by creation supplies the email for the receipt. The receipt constructor also normalizes its recipient in the selected shared function. A learner can trace the original request email, candidate email, and receipt recipient as three values even when two become equal after normalization.

This helps separate data correctness from delivery evidence. Recording an outbound object is not proof that an email was delivered to a human mailbox. The success result contains receiptQueued true because the selected service recorded the outbound item. A delivery worker, provider acknowledgment, bounce, or inbox observation would belong to a later boundary and require its own evidence.

Similarly, generating an application identifier is not evidence that the application persisted. The service waits for createApplication before proceeding, but a deliberately failing implementation could reject after a write. When designing a failure matrix, distinguish generated identifiers, attempted writes, completed repository calls, and durable state.

## Choose a repair contract before a mechanism

One proposed contract is atomic local creation: candidate, application, and outbound record either all commit or all remain absent. That points toward a shared transaction and often an outbox record committed with the application. Another contract allows a durable pending application with retryable receipt delivery. That requires explicit states and a recovery process rather than pretending the entire request was rolled back.

These contracts can both be reasonable in different products. They are not equivalent, and the current code should not be labeled as implementing either without further work. A design review should state what the caller can safely do after a timeout or error. It should also state how an operator finds and repairs partial attempts without guessing which rows belong together.

If you propose a durable idempotency record, include its relationship to the application and outbound record. A key claimed before a crash can otherwise become permanently pending. A record marked successful before the application commit can replay a nonexistent result. The useful design artifact is an ordered transaction and recovery trace, not the phrase add idempotency.

## Independent exercises

Exercise PC02-A: build a five-row failure table for job lookup, stage lookup, candidate persistence, application persistence, and outbound recording. Define whether each fake fails before or after its write. Predict which later calls are skipped and which collections may change.

Exercise PC02-B: trace an outbound failure followed by same-key retry with sequential identifiers. Record every candidate, application, and receipt relationship. Explain why promise sharing alone does not guarantee one durable application.

Exercise PC02-C: compare direct service input, public route schema, shared candidate construction, and receipt construction. Identify one rule or normalization at each applicable boundary. Propose an atomic or explicitly recoverable workflow and state the observable acceptance criterion.

Use the educational model to test your failure reasoning, then compare its assumptions against the actual source. Passing a model test establishes consistency of the model and its oracle; it does not substitute for executing the service with the real repositories.
