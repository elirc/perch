# 32. Independent capstone: candidate merge and audit integrity

This capstone is a proposed domain extension, not an application change. Use [candidate and application shapes](../../packages/shared/src/recruiting.ts), [recruiting persistence](../../packages/db/src/recruiting.ts), [interview relationships](../../packages/shared/src/interviews.ts), [comments](../../packages/shared/src/collaboration.ts), and [offers](../../packages/shared/src/offers.ts). Design a manual merge of two candidate records while preserving application, interview, comment, and audit meaning.

## Begin with a deliberately difficult fixture

Create candidate C1 and C2 in Cedar with the same normalized email but different source and resume text. Give C1 an application to job J1 and C2 applications to J1 and J2. Attach an interview and scorecard to one application, comments to both candidates, and an offer to one application.

This fixture prevents a trivial merge that only changes an email field. The current application uniqueness rule rejects duplicate organization/candidate/job combinations, so moving both J1 applications to one candidate identity creates a conflict that needs a business decision.

Use synthetic content and explicit identifiers. Do not assume same email proves the records represent one person. The capstone includes a human-confirmed merge decision and an audit record explaining that confirmation. Automated identity resolution is outside its scope.

## Deliverable one: a relationship graph

Draw candidate-to-application, application-to-interview, interview-to-scorecard, candidate-to-comment, and application-to-offer relationships. Mark which identifiers each repository uses for lookup and uniqueness. Include organization scope on every edge.

The graph should distinguish direct candidate references from relationships reached through an application. Moving a candidate pointer does not automatically update comments keyed directly by candidateId, while interviews can remain associated with an application whose candidate reference changes. The proposal must account for both patterns.

Also identify user-visible labels and audit records that should preserve historical identity. A merge can choose one surviving candidate ID while retaining aliases or a redirect record for the retired ID. Silent deletion of the source record can break links and obscure why historical data moved.

## Deliverable two: conflict policy

Choose how to handle two applications to the same job. Options include retaining both with an explicit exception model, selecting one authoritative application and linking the other as merged history, or rejecting the merge until a reviewer resolves the conflict. The current uniqueness rule means you cannot simply reassign both and pretend no conflict exists.

Define field precedence for name, email, phone, resume text, source, and tags. A union of tags may be reasonable, but choosing resume text or source requires a rule. Preserve provenance so a reviewer can understand where the surviving values came from.

The contract should reject cross-organization merges and unauthorized actors before changing any relationship. A same-email match across Cedar and Birch is not permission to combine their data. The negative fixture should snapshot every affected collection and require all fields unchanged on denial.

## Deliverable three: atomic or recoverable execution

A transaction can update the surviving candidate, reassign selected relationships, create redirects and audit evidence, and mark the source merged together. If the storage model cannot make all resources atomic, define durable stages and recovery rather than leaving half the graph moved without a ledger.

Include expected versions for both candidates and any applications whose identity relationships change. A concurrent stage move or offer decision may occur while the merge is prepared. Decide whether the merge conflicts, retries after review, or operates on a stable snapshot with compatible commands.

A merge command identity should make retry after an unknown response safe. Replaying a completed merge should return the same surviving identity and audit record, not append another merge event or duplicate comments. A conflicting payload under the same command identity should be rejected explicitly.

## Deliverable four: independent model and mutation

Build a disposable educational model of the relationship graph using plain data structures. The model is not the current application. Its oracle should assert referential integrity, organization isolation, chosen uniqueness policy, preserved audit provenance, and all-fields-unchanged rejection.

Inject failure after one relationship update and before another. Under an atomic model, restore the precommand state; under a recoverable model, persist a truthful intermediate state and complete it through an idempotent recovery procedure. Do not simply catch the exception and declare rollback without comparing the graph.

Add a semantic mutation such as skipping comment reassignment, dropping an offer link, or applying cross-organization identity without validation. The mutation should execute and fail a specific graph invariant. A syntax error does not demonstrate that the oracle protects the business contract.

## Deliverable five: user and operator recovery

The UI should preview the surviving record, conflicting applications, field choices, and affected relationship counts before the user confirms. A count should be backed by identified records, because two comments and two offers can still be linked incorrectly while counts match.

After execution, show the surviving identity and a link to the audit outcome. If the response is unknown, offer reconciliation by command identity rather than inviting an immediate unrelated merge. If the merge is rejected as stale, preserve the user's decisions but refresh the changed facts before confirmation.

An operator view should explain incomplete recovery states without exposing unnecessary candidate content. It should support safe retry of the same merge command and distinguish a canceled merge from a completed one with a delayed response.

## Rubric

Award twenty points for the relationship graph and scope, twenty for explicit conflict and field-precedence rules, twenty for transaction or recovery coherence, twenty for the independent model and meaningful mutation, and twenty for user/operator recovery. A passing packet earns seventy; a distinction packet earns ninety.

The evaluator changes one assumption: C2 receives a new J2 application after preparation, or the two candidates belong to different organizations, or the selected surviving application already has an offer. The learner must recompute the outcome without discarding the entire contract.

Do not implement this merge in the real application during the course exercise. The deliverable is a reviewable proposal and owned model. Actual schema changes, data migration, and deployment would require separate implementation and integration evidence.

## Independent exercises

Exercise PC32-A: build the difficult fixture and relationship graph, including the duplicate J1 application conflict and direct versus indirect candidate references.

Exercise PC32-B: specify field precedence, version checks, command replay, and unchanged-state denial. Choose an atomic or explicitly recoverable execution model.

Exercise PC32-C: design the mutation and failure injection, then perform the changed-assumption review. Score the packet and identify the smallest real adapter test needed before implementation.
