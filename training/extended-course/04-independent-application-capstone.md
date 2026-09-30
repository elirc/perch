# 04. Independent capstone: a recoverable public application

Your foundation capstone is a design and evidence packet for a public job application that can be retried without confusing the applicant or the recruiting team. The current source is the starting point, not a production guarantee. You may propose changes, but you must preserve an explicit boundary between what the inspected implementation does and what your design would require.

Use one organization, one open job, one initial pipeline stage, and a synthetic applicant. Give every request an explicit client key and every generated record a distinct identifier. Begin with a successful application trace so the reviewer can understand the intended relationships before you introduce failure.

## Deliverable one: a request-to-record trace

Show the public route schema, service attempt identity, job and stage reads, candidate creation, application creation, outbound recording, and response. For each boundary, record the value shape and whether it can reject, fulfill absence, or succeed with a record. The route's missing-result response must not be confused with a rejected service promise.

Include one changed-payload replay. Explain why the current cache returns the earlier attempt and which proposed behavior you prefer: replay the original result, reject the mismatch, or treat the request as a new attempt through an explicit new key. Whatever you choose, state it as a contract the client can follow.

## Deliverable two: a failure matrix

Cover closed job, absent stage, candidate failure, application failure, outbound failure, and a timeout whose server outcome is unknown to the client. For write failures, specify whether the controlled collaborator throws before or after recording its value. Without that timing, the expected state is underspecified.

Each row needs candidate, application, outbound, and attempt-record observations. In the current implementation, the last category is an in-memory promise entry. In a durable proposal, it may be a persisted attempt record with a state and payload fingerprint. Do not use the same label while silently changing its storage and recovery semantics.

The outbound-failure row should distinguish recording a message from delivering it. A successfully recorded outbox item can still require delivery retries, and a provider acknowledgment can still differ from a human reading the message. Your acceptance criteria should stop at the boundary your design actually controls.

## Deliverable three: one coherent recovery contract

Choose either atomic local creation or an explicitly recoverable partial workflow. For atomic local creation, define which writes share a transaction and how the idempotency result becomes visible with them. For a recoverable workflow, define pending states, ownership of retries, and how operators identify abandoned attempts.

Include a crash immediately before commit and a crash immediately after commit but before response. The second case is essential: the client may retry even though the application exists. A design that only handles thrown validation errors does not address this uncertainty.

If you use an expiration policy, explain what happens when a key expires while related application data remains. Expiration should not accidentally turn a delayed retry into an unexplained duplicate. A finite replay window can be reasonable, but the client and operator contract must name it.

## Deliverable four: bounded evidence

Run the educational model and report its fifteen assertions as model evidence. Then write a source-conformance checklist for the actual TypeScript service. Identify which claims need a real-service test, a repository integration test, or an HTTP test. You do not have to start the full application to earn credit, but you must not claim those tests ran.

Your proposed real-service test should use deterministic identifiers and a controlled outbound failure. Your repository test should cover the current candidate-identity uniqueness rule. Your HTTP test should cover schema rejection and missing-result translation. These tests answer different questions and should not be compressed into one vague end-to-end requirement.

## Rubric and review meeting

Award twenty points for the trace: correct order, value transformations, and result categories. Award twenty for the failure matrix: explicit failure timing, cross-collection state, and retry effects. Award twenty for the recovery design: transaction or state-machine coherence, crash windows, and replay semantics.

Award twenty for evidence: accurate model scope, useful real-service test design, and repository-versus-HTTP distinctions. Award twenty for communication: synthetic reproducible examples, precise current-versus-proposed labels, and a client-facing explanation of retry behavior. A packet claiming real TypeScript execution from the Python model loses the evidence category until corrected.

At the review meeting, the reviewer chooses one failure row and changes its timing from before-write to after-write. The learner must revise the predicted state without abandoning the contract. This is a better assessment of understanding than memorizing the original table because it tests whether the learner tracks causality.

A passing packet earns seventy points and contains no unsupported durability or delivery claim. A distinction packet earns ninety and gives a reviewer enough detail to implement one bounded test without asking which identifiers, stages, or failure point to use. The separate solutions show a reasoning path, not a mandatory storage technology.
