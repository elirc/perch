# 15. Fractional ordering and pipeline configuration

Read [ordering functions](../../packages/shared/src/ordering.ts), [RecruitingService](../../apps/api/src/recruiting.ts), and [the recruiting repository](../../packages/db/src/recruiting.ts). Fractional positions make a small reorder operation cheap because most siblings retain their numbers. They also introduce numeric and concurrency contracts that are easy to overlook when the first demonstration uses widely spaced integers.

## Understand the four position cases

positionBetween returns one thousand when neither neighbor exists. With only a following position, it subtracts one thousand. With only a preceding position, it adds one thousand. With both positions, it requires the first to be less than the second and computes their midpoint.

These cases support inserting into an empty list, prepending, appending, and inserting between neighbors. Negative positions are not rejected by the function and can arise after repeated prepends. A position is an ordering coordinate, not a human-visible ordinal that must begin at one.

A test should assert relative order rather than assume every result remains a positive multiple of one thousand. The initial default pipeline uses spaced positions, but later reorders can produce fractions. A database schema that stores only integers would not preserve the selected algorithm's full output.

## Reorder removes the moving stage before finding neighbors

reorderStage finds the moving stage, removes all rows with that identifier from the remaining array, sorts the remaining stages, and finds the insertion index before the requested target or at the end. It computes a new position from adjacent remaining stages, returns a copied moving stage with that position, and sorts the result.

Moving C before B in A, B, C produces A, C, B while A and B keep their positions. The original input array and stage objects are not directly assigned new positions by this function; the moved stage is copied. The source-bound lab checks the resulting identities and original positions.

Moving a stage before itself is a special case. The target was removed from remaining, so the lookup returns not found and the function throws. A UI may avoid offering this action, but a direct caller can still request it. Decide whether a future contract should treat it as a no-op or retain the current rejection.

## Finite numbers do not guarantee a strict midpoint

JavaScript numbers have finite precision. For adjacent representable values such as one and one plus Number.EPSILON, the computed midpoint can round to one endpoint. The function checks increasing bounds before calculating, but does not verify that the returned value is strictly between them.

The new source-bound lab executes this exact case and observes the midpoint equal to the lower bound. That is stronger evidence than a general warning about floating-point arithmetic. It identifies a concrete input for which the strict-interior interpretation does not hold.

The existing property test uses a restricted range and a minimum gap. Its title describes a broad intention, but its generated domain does not cover every adjacent finite pair. Reading the title alone would overstate what the test establishes. A regression fixture for the adjacent pair makes the boundary reproducible independently of random generation.

## Rebalancing is a proposed recovery protocol

One proposal detects when no representable interior position exists and renumbers a scoped pipeline with spaced values. This changes several rows rather than one, so it needs a coherent transaction or version boundary. A concurrent reorder must not apply a midpoint computed from positions that were just replaced without detecting the stale configuration.

A rebalance should preserve stage identity and relative order. Applications refer to stage identifiers, so changing positions should not move an application to a different stage. Reports based on rank may still change interpretation if relative order changes, which is why rebalancing and actual reordering must remain distinct operations.

A test can begin with tightly packed positions, request an insertion, perform a proposed rebalance, and assert unique identities, preserved sibling order, strict ordering, and unchanged application stage references. The current source has no rebalance implementation; this is an independent extension.

## Duplicate positions need a policy

Even before precision exhaustion, data can contain equal positions from concurrent edits or imports. The selected sort compares numeric positions and does not add an explicit identifier tie-breaker. A robust configuration contract should decide whether equal positions are invalid, repaired, or ordered deterministically by another field.

Do not silently assign a tie-breaker only in the browser while the server and reporting code use another order. PipelineBoard, stagesForJob, and funnelReport should agree on the relevant order if the product presents one shared pipeline. A cross-layer fixture with equal positions can expose disagreements.

If a migration introduces a unique position constraint, plan how existing ties are resolved. Rejecting all data at startup is not a useful repair strategy. Use a synthetic migration dataset and an explicit deterministic normalization rule for the exercise.

## Reordering has no application-version protection

RecruitingService.reorder reads stages, computes a reordered array, and calls replaceStages. The application move path has a version check in saveTransition, but that check does not version the pipeline array. Two reorder requests can compute from the same old configuration and replace each other's results.

A proposed pipeline version can make replacement conditional on the version read. The returned conflict should identify that configuration changed and prompt a refresh. Automatically replaying a relative move may be acceptable in some interfaces, but its meaning can change if the target stage moved or disappeared.

Define the command in identity terms: move stage C before stage B at expected pipeline version V. That is clearer than submitting only a numeric position calculated by the client. The server can then validate current membership and compute a position under the authoritative configuration.

## Pipeline configuration affects other features

Application creation chooses the first stage returned by stagesForJob, which sorts by position. Moving a terminal stage to the beginning can therefore change the initial stage selected by the current service path unless another rule prevents that configuration. The selected reorder function does not protect a designated initial stage or terminal-stage placement.

Funnel reporting also derives rank from positions, so reordering can change historical-looking reached counts even when no application moved. This follows from the current-rank report definition. A product requiring stable historical reporting may need versioned pipeline configuration or event-based metrics.

These effects are reasons to treat reorder as a domain command, not merely a visual preference. A capstone can propose constraints such as a fixed initial stage, explicit terminal lanes, or versioned report definitions, but it must show how those constraints interact with current application creation and reporting.

## Independent exercises

Exercise PC15-A: calculate empty, prepend, append, midpoint, and move-before-self cases. Explain why positions are coordinates rather than display ordinals.

Exercise PC15-B: reproduce the adjacent-number midpoint result and design a rebalance protocol with a stale-configuration case. State what the existing property test's input domain does and does not establish.

Exercise PC15-C: trace how reordering affects first-stage application creation and rank-based funnel reporting. Propose one configuration invariant and an atomic pipeline-version contract.
