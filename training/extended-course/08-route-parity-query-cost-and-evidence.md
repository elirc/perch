# 08. Route parity, query cost, and evidence boundaries

Read the candidate, stage, export, and funnel routes in [app.ts](../../apps/api/src/app.ts), together with [object policy](../../packages/shared/src/object-policy.ts) and [recruiting repository](../../packages/db/src/recruiting.ts). This chapter teaches a route audit as a data-flow exercise. It does not execute requests against a live service or claim a production incident.

## Compare sibling routes rather than isolated helpers

A helper can be correct while one route omits it. To review object visibility, list every route that returns candidate-related data and record its capability check, organization scope, object-policy application, and final projection. Use the current source rather than assuming all routes with similar names share middleware beyond what is actually present.

The candidate list route authorizes candidate read, obtains organization-scoped candidates, and, for interviewer principals, filters each candidate through candidateVisible before calling searchCandidates. The candidate detail route authorizes, checks candidateVisible, and then obtains the organization-scoped candidate. These paths provide concrete examples of capability plus object-level filtering.

The selected CSV export route authorizes candidate read and lists organization-scoped candidates, then maps them into export rows. It does not call the same interviewer-specific candidateVisible filter in the inspected handler. This is a source-derived parity gap if the intended export policy is identical to interactive candidate visibility. It is not yet an executed proof of a client-visible disclosure.

A good learning exercise states the intended parity contract and designs a synthetic route test. Use one interviewer assigned to candidate C1 and not C2, then compare list, detail, and export outcomes. The test should inspect exported row identities, not only status codes, because all three requests may be authorized at the capability level.

## Organization scope and object binding are separate

The stage-list route authorizes a principal for the organization in the URL, then calls recruiting.stages with the supplied job identifier. The reorder route similarly authorizes job management for that organization and passes job and stage identifiers to the service. The inspected stage repository keys stages by job identifier and does not itself accept organization identity for these methods.

That creates a review question: where is the supplied job bound to the authorized organization for these routes? The selected handlers do not show a job lookup establishing that relationship before the stage call. A complete conclusion should inspect identifier assumptions and surrounding route composition, then execute a controlled two-organization fixture if the contract requires isolation.

Do not solve the question by asserting that globally unique identifiers are authorization. Uniqueness helps identity, but knowing an identifier and being authorized to its owning organization are different facts. Conversely, do not claim an exploit was demonstrated when only a source path has been traced. The course's current evidence is the missing explicit binding in the selected route path and a proposed test.

## Count repository work in candidate visibility

candidateVisible obtains the organization's applications and also calls allInterviews. allInterviews obtains applications again, requests interviews for each application, and flattens the groups. The candidate-list route invokes candidateVisible for each candidate when the principal is an interviewer.

Let C be the number of candidates and A the number of applications in a stable fixture. Ignoring the outer candidate-list call, each visibility check performs one application-list call directly, another through allInterviews, and A interview-list calls. Repeating that per candidate gives two C application-list calls and C times A interview-list calls under those assumptions.

The outer candidate list adds its own repository call. The exact runtime cost depends on repository implementation, dataset stability, concurrency, and caching, so these counts are a source-derived call model rather than a measured database query total. In-memory method calls are not automatically network round trips, but the pattern matters if the repository becomes remote.

A proposed optimization can fetch the scoped applications and interviews once, build relationship sets, and evaluate each candidate against those sets. The optimization should preserve the same object-policy result and organization scope. A performance change that accidentally broadens visibility is not acceptable merely because it reduces calls.

## Design a cost-aware correctness test

Use a recording repository double with fixed candidates, applications, and interviews. Assert both the visible candidate identifiers and the collaborator call counts. First capture the current behavior as a characterization. Then define the desired budget for a proposed optimized path and compare results across the same fixtures.

Include an interviewer assigned to one application, an unassigned candidate, and a candidate with multiple applications. This prevents a simplistic one-candidate-one-application cache from passing accidentally. Also include an empty organization to test the zero-row case without inventing nonexistent relationships.

A timing benchmark alone is weaker for this first experiment because machine load and in-memory speed can hide redundant work. Call counts expose the structural change. Later, a representative repository benchmark can measure latency, allocation, and query plans, but it should retain the correctness oracle.

## Read declared evidence fields carefully

The funnel route returns an evidence object with queryCount two, scope identifying the in-memory teaching repository, and productionClaim false. Its source performs a parallel pair of repository calls for applications and stages before computing the report. The explicit scope is useful, but a declared queryCount field is not an independent measurement of a future database adapter's internal queries.

If a repository method performs several database calls internally, the two service calls would not imply two SQL queries. A performance report should distinguish logical repository invocations, database statements, network round trips, and elapsed time. The selected route's teaching evidence should not be copied into a production benchmark claim without instrumentation.

A learner can build a small evidence table with one row for source-declared count, one for recorded fake calls, one for actual repository instrumentation, and one for host latency. Each row answers a different question. This makes performance discussion more precise and avoids treating a friendly response field as a universal guarantee.

## Error translation affects audit conclusions

Several routes return explicit forbidden or not-found responses when authorization helpers or lookups fail. Other operations can throw from shared domain or repository methods. Before claiming a particular HTTP response for a version conflict or invalid stage move, inspect the relevant handler and framework error behavior or execute a host test.

A source audit should record whether a route handles a result locally, catches an exception, or allows it to propagate. These differences affect client recovery and test design. The presence of a domain error message does not automatically establish that a client receives that exact message and status.

For the route-parity exercise, prioritize response data scope first. Then add status and error-body expectations based on actual route execution. This sequence keeps the central visibility contract clear while avoiding unsupported details about framework defaults.

## Independent exercises

Exercise PC08-A: build a parity matrix for candidate list, candidate detail, and CSV export using an assigned interviewer and an unassigned candidate. Separate source evidence from the proposed HTTP assertion and state the intended visibility contract.

Exercise PC08-B: trace organization authorization to stage lookup and reorder. Identify the missing explicit job-to-organization binding in the selected path and design a synthetic two-organization test without using real data or credentials.

Exercise PC08-C: calculate repository call counts for three candidates and four applications under stable inputs. Propose a prefetch optimization with identical visibility results, and distinguish repository call counts from measured SQL queries or latency.
