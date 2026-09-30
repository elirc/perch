# 10. Funnel ranks, duration intervals, and cohort meaning

Read [reporting functions](../../packages/shared/src/reporting.ts), [reporting tests](../../packages/shared/src/reporting.test.ts), and the funnel route in [app.ts](../../apps/api/src/app.ts). The purpose of this chapter is to make report semantics explicit enough that a recruiter can understand what a number represents. A plausible chart title is not evidence that the underlying calculation measures historical progression.

## The selected funnel uses current stage rank

funnelReport sorts stages by position and builds a rank map. For each stage, it counts applications whose current stage rank is at least that stage's rank. conversionFromStart divides that count by the total number of supplied applications, or returns zero for an empty cohort.

The function does not inspect StageActivity history. Therefore, reached is a rank-based estimate derived from current position, not a direct count of recorded historical visits. This matters because moveApplication permits movement to any different stage in the supplied pipeline under its selected rules, including backward or skipped moves unless another boundary restricts them.

A candidate currently at Interview contributes to the earlier Applied and Screen ranks even if their recorded path skipped Screen. A candidate moved backward to Applied no longer contributes to Screen under this calculation even if they previously visited it. These are consequences of the current-position model, not arithmetic errors.

## Work through a four-stage fixture

Use stages Applied, Screen, Interview, and Offer with increasing positions. Put one application in Applied, two in Screen, one in Offer, and one in an unknown stage identifier. The supplied cohort has five applications. Applied reached is four, Screen reached is three, Interview reached is one, and Offer reached is one.

The unknown-stage application receives a fallback rank of minus one, so it contributes to none of the stage counts while remaining in the denominator. The resulting conversions are four fifths, three fifths, one fifth, and one fifth. This is a useful fixture because it exposes both unknown-stage handling and denominator choice.

A report could instead reject unknown stages, exclude them from the cohort, or show an explicit unknown bucket. Those are alternative contracts. The course should not silently change the denominator to make the first stage display one hundred percent if the current function includes all supplied applications.

## Terminal stages complicate rank interpretation

The default pipeline includes terminal stages, but funnelReport uses position rather than the terminal flag to determine rank. A rejected application placed late in the order can therefore count as having reached earlier ranks under this model, even though rejection is not necessarily progression through every positive hiring stage.

This observation motivates a reporting-design exercise rather than an immediate accusation that the function is universally wrong. If the intended chart is cumulative pipeline position, its semantics can be documented. If the intended chart is historical stage visitation or conversion through a success path, the current inputs and calculation are insufficient.

A historical visitation proposal could use activity records and count distinct application-stage visits. A path-specific conversion proposal could define transitions and denominators separately for hiring and rejection outcomes. Both need careful treatment of repeated visits, skipped stages, and stage configuration changes.

## Denominators are part of the product contract

conversionFromStart always divides by the supplied application count. It does not divide by the preceding stage's reached count. Therefore, it is not a step-to-step conversion rate. A learner should label the output accordingly and avoid comparing it with a neighboring-stage ratio as though the two were interchangeable.

For the four-stage fixture, Screen from-start conversion is three fifths. A ratio from Applied reached to Screen reached would be three fourths. Both calculations are meaningful under different questions, but only the first is returned by this function. A report specification should name the numerator, denominator, cohort, and time boundary for each metric.

The route's cohort is the applications returned for the requested organization and job. The selected route does not introduce a date-window filter in this handler. A chart caption claiming applicants from the last month would therefore need additional filtering evidence, not just a browser-selected label.

## Completed durations pair consecutive activities

completedStageDurations groups activities by application identifier and sorts each group by occurredAt. It then considers each adjacent pair. The duration is the difference between the next event's time and the current event's time, assigned to the current event's toStageId.

This treats an event as entering its destination stage and the next event as ending that interval. The final event has no following event, so its current open interval is omitted. There is also no initial interval from application creation to the first event unless the caller supplies an appropriate entry event or another calculation handles it.

Use an entry to Applied at ten o'clock, a move to Screen at eleven, and a move to Interview at thirteen thirty. The function records one hour for Applied and two and a half hours for Screen. Interview remains open and receives no completed duration from this sequence. The existing test encodes this example; it was inspected rather than run in this installment.

## Gaps and continuity need explicit assumptions

The duration function does not verify that the next event's fromStageId matches the current event's toStageId. It uses adjacent timestamps and the earlier destination. If events are missing or inconsistent, the result can still be computed but may not represent an uninterrupted stage stay.

A controlled fixture can omit the Screen-to-Interview event and include a later event from Offer to Hired. The function will still pair adjacent records, but the interpretation needs review. A production-oriented report may need continuity validation, an unknown-duration bucket, or a completeness flag rather than silently presenting every interval as trustworthy.

The function also groups only by application identifier, not by organization plus application. The caller's scope and identifier uniqueness assumptions matter. A pure function test can supply mixed-organization events with the same application identifier and observe grouping, but an endpoint-level conclusion requires knowing how the repository scopes its input.

## Timestamp parsing is another boundary

Sorting uses string comparison of occurredAt, while duration calculation constructs Date objects and subtracts their times. Consistent normalized timestamps support the intended chronology. Invalid dates can yield nonnumeric durations, and inconsistent formats can make lexical ordering disagree with chronological order.

A report contract should define accepted timestamp representation and how invalid or equal timestamps are handled. Equal timestamps can yield zero-length intervals. A negative duration after unusual ordering or malformed data should not be silently treated as ordinary time in stage without investigation.

A deterministic test suite can use exact UTC timestamps and known millisecond differences for baseline behavior, then explicit invalid or inconsistent cases for robustness. Do not mix local-time strings into a simple duration oracle unless the test intentionally addresses timezone parsing.

## Design an honest reporting interface

A useful response can expose cohort size, metric definition, unknown-stage count, and whether durations include only completed intervals. These fields help a user interpret the numbers without reading source. They should reflect measured or computed facts, not merely decorate a report with confidence language.

A proposed historical funnel should have an independent oracle built from small event traces. A proposed current-rank funnel should clearly state that backward moves and terminal-stage positions affect counts. Keep both available as different reports if they answer different user questions rather than forcing one ambiguous metric to serve every purpose.

## Independent exercises

Exercise PC10-A: calculate the four-stage fixture with one unknown-stage application. Compare from-start conversion with step-to-step conversion and state the exact denominator returned by current code.

Exercise PC10-B: create a skipped-stage and backward-move trace. Explain how the current-rank funnel differs from historical visitation, including the effect of a late terminal rejection stage.

Exercise PC10-C: compute completed durations for three events, then introduce a missing transition and an invalid timestamp. Propose continuity and data-quality output without claiming the current function performs those checks.
