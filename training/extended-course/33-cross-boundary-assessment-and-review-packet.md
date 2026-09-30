# 33. Cross-boundary assessment and review packet

This assessment integrates the available Perch route. It tests whether you can follow identity, authorization, state, and evidence across boundaries without treating a type, field name, or success callback as a complete guarantee. Use current source and the bounded runners, and write answers before consulting the separate review guide.

## Station one: classify four kinds of identity

Explain candidate identity, application identity, client attempt identity, and notification delivery identity. Give a case where two records share an email but have different candidate identities, and a case where the same attempt key on another job denotes a different server composite identity.

Then explain why a bulk command's idempotencyKey does not imply replay storage in the selected route. The evaluator should ask you to point to actual lookup, claim, or result persistence before accepting an idempotency claim. A field name is evidence of intent, not implementation.

A strong answer connects identity to recovery: which value is reused after unknown outcome, which changes for a new business intent, and which identifies a durable effect. Avoid one universal UUID explanation that ignores those distinct roles.

## Station two: isolate authorization layers

Construct an interviewer with candidate-read capability but no panel assignment for C1. Compare candidate list, detail, and export under the intended parity contract. Then construct a valid Cedar manager-capability principal requesting Birch stages through a Cedar-scoped URL.

Identify the first guard each fixture is meant to reach and what state or data must remain absent. Explain why a missing-token test cannot prove those object boundaries. Include the repository interface differences that make stage scope different from findCandidate's organization check.

The assessment does not ask you to exploit a live service. Use synthetic data and a proposed or disposable test harness. Source tracing and executed host evidence should be labeled separately.

## Station three: reason about numerical and parser boundaries

Calculate positionBetween for ordinary spaced values and for adjacent representable numbers. Explain why the latter can equal an endpoint and how a proposed rebalance changes the configuration transaction. Then trace a standalone carriage return through CSV export and parse.

The source-bound runner executes both mechanisms. State which assertions characterize current limitations and which would change under a repair. Do not claim a passing characterization means the product requirement is satisfied.

Add a NaN pagination input and explain why min/max clamping does not make it finite. A complete answer assigns validation to the appropriate boundary and defines the desired user-visible rejection or fallback.

## Station four: distinguish local success from business success

Compare a fulfilled fetch with a 403 response, a rejected network promise, a valid 201 response, and a malformed successful JSON object. Trace how CollaborationPanel, OfferWorkspace, and the helper modules treat those cases differently in current source.

Propose one common transport contract that preserves status, sanitized category, and unknown outcome without coercing every failure into an empty list. Then describe how a form preserves draft B when an earlier submission A fails late.

The evaluator should reject claims that TypeScript casts validate JSON or that onSuccess necessarily means the server accepted the business command. The answer must identify the promise and response boundary involved.

## Station five: protect concurrent decisions

Trace two application moves from one version and compare them with two offer decisions from one pending snapshot. The application repository has a predecessor-version check; the offer repository's selected save does not. Explain why pure immutable return values do not prevent the latter lost update.

Add a rejected offer resubmission and a delayed old-round approval. Propose version and round identity, then explain how the client should handle conflict without silently approving changed compensation. A correct answer separates command replay from automatic business retry.

The fixture should assert activity or decision history as well as final status. A system can end in a plausible state while retaining incorrect accepted-event evidence.

## Station six: preserve report and UI meaning

Use a cohort containing an unknown stage and a backward-moved application. Explain current-rank reached counts, from-start denominator, and rounded display percentages. Then show why a report caption of zero before data exists is different from an actual empty cohort.

Describe the invalidation needed after application creation, stage movement, and pipeline reorder. State which current callbacks invalidate which keys and which behavior depends on query-client configuration. Do not infer measured database query counts from a declared response field.

A strong answer provides a small independent arithmetic fixture and a separate component freshness fixture. It does not rely on a large screenshot or a plausible-looking percentage as its oracle.

## Station seven: design durable recovery

Choose public application acceptance or comment notification delivery. Draw the local transaction, durable intent, claim, external effect if any, and completed outcome. Include crashes before commit, after commit before response, and after external effect before local completion.

State the provider or storage assumptions required for replay. If an assumption is removed, identify the resulting unknown-outcome state rather than retaining an unsupported exactly-once claim. Include a retention policy and a stale-owner case.

This station is a design proposal. The current runners do not create a durable database or send messages. The answer should use synthetic models and identify the real adapter tests needed before implementation.

## Scoring and handoff

Score each station out of twelve: four for current-source reasoning, four for a concrete fixture or trace, and four for evidence limits and recovery semantics. The seven stations total eighty-four points. Award sixteen more for a maintainer handoff that states the concrete problem, proposed behavior, affected boundaries, exact executed checks, and remaining integration work.

A passing packet earns seventy points and contains no claim that a model, type-stripped runtime test, or source inspection was a full API or browser run. A distinction packet earns ninety and includes a counterexample that defeats a plausible incorrect implementation.

The handoff should be concise enough for a reviewer to act on. Name the smallest proposed change and its acceptance test. Keep separate topics separate: fixing CSV escaping should not silently rewrite authorization, and adding offer versions should not claim to implement email delivery.

## Maintaining evidence over time

When source changes, rerun the bounded labs and inspect changed claims. Type-only import erasure and copied module scope may cease to fit a file after new runtime dependencies appear. A failed import can mean the harness needs adaptation, not that a business rule regressed.

Preserve exact source identity and distinguish old incident descriptions from current behavior. A repaired flaw should become a historical or before-and-after exercise rather than remain falsely described as present. The course is useful when it teaches accurate reasoning, not when it preserves dramatic claims after they stop being true.

## Independent exercises

Exercise PC33-A: complete stations one through three with explicit identities, guard reachability, and numerical/parser oracles. Rewrite every overbroad guarantee into a defensible claim.

Exercise PC33-B: complete stations four and five with late-response and concurrent-decision traces. State which user action is safe after each known or unknown outcome.

Exercise PC33-C: complete stations six and seven and produce the sixteen-point maintainer handoff. Score the packet and identify the smallest unexecuted integration boundary before publication.
