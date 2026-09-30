# 3. Calculate what the funnel actually measures

Read [funnelReport](../../../packages/shared/src/reporting.ts) and its focused tests. The helper sorts stages by numerical position, maps each stage ID to its rank, and counts applications whose current stage rank is at least the output stage's rank. It divides each count by the number of supplied applications. This is a current-position projection, not a replay of historical stage activity.

## Fixed cohort

Define stages Applied at position one, Screen at two, Offer at three and Hired at four. Supply eight applications: A and H currently Applied; B and E currently Screen; C currently Offer; D and G currently Hired; F currently refers to an unknown stage ID. All belong to the intended synthetic job and organization for this first fixture.

Write the rank of each application. F receives the fallback rank minus one because its stage ID is absent from the stage map. It does not count as reaching any listed stage, but it remains part of the denominator because applications.length is eight.

The resulting counts are seven, five, three and two. The conversions from the supplied starting population are seven eighths, five eighths, three eighths and two eighths. Express them as 87.5%, 62.5%, 37.5% and 25% for a human-facing calculation sheet, while retaining exact fractions in the oracle.

## Why the first stage can be below one hundred percent

The unknown stage application remains in the denominator but contributes to no reached count. Therefore the first stage's conversion is not necessarily one. This is an important signal about the supplied data or stage configuration. A chart that assumes the first bar always equals the cohort size can conceal missing or inconsistent stage references.

Decide how the product should display this. Options include an explicit unclassified count, validation that rejects incompatible stage/application sets, or a documented exclusion policy with a different denominator. Each changes the meaning of the chart. Do not silently remove F merely to make the first bar look tidy.

## Backward moves reveal the proxy

Move D from Hired back to Applied in the current application array. The counts become seven, four, two and one. The helper now treats D as not reaching Screen, Offer or Hired, even if a real history showed that D visited all three earlier. No activities were passed to funnelReport, so it cannot know that history.

This does not make the helper inherently wrong. It means the label must match the metric. A current pipeline distribution projected cumulatively is different from an ever-reached funnel. To implement an ever-reached metric, define a historical cohort, stage identity across configuration changes and treatment of resets or duplicate events.

## Stage reordering changes the meaning

Restore D to Hired, then swap the positions of Offer and Screen. The sorted stages become Applied, Offer, Screen, Hired. Current application stage IDs remain unchanged, but their ranks change. The output counts become seven, five, four and two in that new order.

This is another reason to preserve configuration identity in historical reporting. A chart recalculated using today's stage order can change even if no application moves. If the product wants historical comparisons, decide whether to use the stage configuration at event time, report time or a versioned canonical order.

## Denominator ownership

The helper does not filter applications by job, organization, creation date or a starting-cohort definition. The caller supplies the population. Mixing applications from different jobs whose stage IDs do not belong to the supplied stage list can lower conversions through the unknown-rank behavior. Mixing compatible-looking stage IDs can create a misleading aggregate without any local exception.

An integration test should establish which population the API or report workspace supplies. A pure-function test can verify the calculation for its input, but it cannot establish that the input is the correct authorized cohort. Keep both tests in the evidence ledger.

## Exercises

F1: calculate the baseline counts and conversions, then explain the unknown-stage application in one sentence suitable for a report tooltip.

F2: compute the backward-move and reordered-stage cases. Identify which changes reflect current state and which merely reflect configuration. Explain why neither calculation proves historical progression.

F3: define a proposed ever-reached report. Specify cohort membership, stage versions, repeated visits, backward moves and unknown stages. Supply one fixture where its answer intentionally differs from the current helper, and mark it as a new contract rather than a failing characterization.

[Workbook index](README.md) · [Worked answers](answers.md)
