# Worked design: Design application submission and private recruiter search with reliable receipts

## Start with a bounded user journey

A candidate submits once, receives a stable application identity, and can reconcile a timeout. A recruiter searches permitted candidates. An asynchronous receipt is useful confirmation but is not the authority for whether the application exists.

The invariant is: **A retry of one accepted application intent does not create a second application, and private candidate data is released only through authorized recruiter reads.**

Non-goals: Do not build automated hiring decisions, infer candidate quality from a toy skill count, or split search and submission into independently deployed services without a measured need.

Before choosing infrastructure, write three acceptance examples: an ordinary successful operation, a repeated or conflicting operation, and an unavailable dependency. Define what the user can still do in each case. A phrase such as highly available is incomplete until you name the operation and the behavior allowed when a dependency fails.

## Worked target architecture

This is the teaching design to evaluate, not a deployment inventory. [Source observations](README.md) distinguish what is present from what is proposed.

```mermaid
flowchart LR
    Candidate[Candidate form] --> API[Application API]
    API --> DB[(Applications and operation receipts)]
    API --> Outbox[(Receipt intent)]
    Outbox --> Worker[Receipt worker]
    Worker --> Mail[Notification adapter]
    Recruiter[Recruiter search UI] --> Search[Authorized search API]
    Search --> DB
```

Keep the submission request small enough to validate predictably and give the user a stable outcome. Resolve the organization/job context on the server, validate the public fields, and store the application with the logical submission identity. The browser's idempotency key must have a server-defined scope, conflict policy, and retention period; its presence is not the whole design.

Write the application and a durable receipt-delivery intent in one transaction in the proposed design. A worker can deliver the receipt later, retry failures, and record its progress. The application remains accepted even if email is delayed. Avoid presenting receiptQueued as receiptDelivered, and do not make a temporary email failure invite a duplicate application.

Recruiter search uses a different response contract from public application submission. Apply access control before constructing the returned fields. A note omitted from JSX can still leak if it exists in the raw response. If search is cached, the key and invalidation policy must match the authorized representation, not just the query text.

The form keeps its local draft while request outcomes are pending or uncertain. A later refresh can update an untouched baseline without erasing edits. Treat search request identity and draft ownership as client concerns layered on top of, rather than replacing, server authority.

## Read the diagram as a set of obligations

For each arrow, state the caller, trust context, timeout or transaction boundary, and observable outcome. Label a database write differently from a notification hint or a local draft update. A line crossing into a worker or provider is a potential failure window; it does not inherit atomicity from an earlier database transaction.

Choose one authoritative record for each decision. Derived caches and UI projections can be rebuilt only if the source of truth and reconstruction policy are clear. A read replica or cached response can be appropriate for some reads while being inappropriate for the admission decision that protects the invariant. Name that distinction before adding either component.

## First implementation slice and later growth

The first proposed slice should support the bounded journey with the existing architecture wherever possible. Include contract validation, authorization, the decisive state transition, a truthful response, and the focused regression that rejects the named failure. If the existing code already meets the behavior, the useful work is characterization and evidence rather than replacement.

Scale in response to a specific bottleneck. More stateless API instances may help request handling while leaving a hot row, connection limit, provider quota, or downstream queue unchanged. A queue can smooth a burst but cannot make sustained arrival exceed processing capacity indefinitely. A cache can reduce eligible reads but adds identity and freshness obligations.

Explain one alternative that could be correct under different requirements. Use the [decision record](05-design-decisions.md) to state the cost of your choice and the observation that would make you reconsider it. The goal is a design another engineer can challenge with a concrete failure, not the largest possible collection of boxes.
