# Reference reasoning: Perch

Attempt the [design interview](../06-interview-lab.md) first. This is one defensible direction, not a unique correct architecture or a production patch.

## The core answer

Accept the application independently of notification delivery, using a durable delivery intent for asynchronous receipt work. The invariant remains: **A retry of one accepted application intent does not create a second application, and private candidate data is released only through authorized recruiter reads.**

Keep the submission request small enough to validate predictably and give the user a stable outcome. Resolve the organization/job context on the server, validate the public fields, and store the application with the logical submission identity. The browser's idempotency key must have a server-defined scope, conflict policy, and retention period; its presence is not the whole design.

Write the application and a durable receipt-delivery intent in one transaction in the proposed design. A worker can deliver the receipt later, retry failures, and record its progress. The application remains accepted even if email is delayed. Avoid presenting receiptQueued as receiptDelivered, and do not make a temporary email failure invite a duplicate application.

Recruiter search uses a different response contract from public application submission. Apply access control before constructing the returned fields. A note omitted from JSX can still leak if it exists in the raw response. If search is cached, the key and invalidation policy must match the authorized representation, not just the query text.

The form keeps its local draft while request outcomes are pending or uncertain. A later refresh can update an untouched baseline without erasing edits. Treat search request identity and draft ownership as client concerns layered on top of, rather than replacing, server authority.

## The failure answer must name the boundary

Inject failure between application acceptance and the client observing its result, then repeat the same logical identity. Separately stop the receipt worker and verify that accepted applications remain queryable while notification age increases. For privacy, assert the raw response for a disallowed recruiter and test two organizations, not only a hidden UI element.

Reject an explanation that replaces this with a technology name. A queue does not by itself decide ownership, a transaction does not automatically include an external effect, and a cache key does not enforce authorization. Ask the learner to put the failure between two concrete steps and show the accepted, rejected, and unchanged state.

## Capacity and tradeoff answer

The cache calculation applies only to responses explicitly safe to share; it is not permission to cache private recruiter output publicly. Four ideal workers at half a second each process8 jobs/s; with5 new arrivals/s, only3 jobs/s reduce the backlog. Delivery quotas, retries, and variable service time can lengthen the ten-minute estimate.

The accepted cost is: The design needs retry state, delivery observability, duplicate-delivery handling, and a user-facing distinction between accepted and receipt pending. The revisit trigger is: Introduce a dedicated search index only when measured authorized queries or ranking needs outgrow the current database approach and reindex/deletion behavior is specified.

Accept alternatives that meet the same clarified contract and expose their costs. Do not reward unnecessary components or a fabricated production traffic number. The strongest follow-up asks what requirement would make this answer wrong and how the candidate would detect that change.

## What counts as completion

The learner can explain one happy path, one competing or failed path, the authoritative data identity, and one calculation with units. They can name the difference between inspected source and proposed design. An application guarantee still needs the corresponding runtime evidence. Historical tests remain historical; no new application verification is implied by reading these notes.
