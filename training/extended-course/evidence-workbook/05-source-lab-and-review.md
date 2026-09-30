# 5. Compare calculations with the actual helpers

The [workbook runner](lab/workbook.mjs) imports the actual search and reporting TypeScript files using Node's type-stripping mode. Their runtime logic is executed directly; the type-only imports disappear. This is not a TypeScript typecheck, a React render, an API request or a database test. Its purpose is to compare the fixed workbook fixtures with the pure helper behavior.

## Run deliberately

From this workbook directory, use `node --experimental-strip-types lab/workbook.mjs` with a compatible Node installation. Read the expected arrays and arithmetic before running it. The runner uses built-in assertions and synthetic data only, does not install dependencies and does not mutate application source.

If the runtime cannot parse a future TypeScript feature, report that as a harness compatibility failure. Do not treat it as evidence that candidate search or reporting semantics changed. The source inclusion makes behavior changes visible, but the execution environment remains a selected educational boundary.

## Search evidence

The search assertions cover unfiltered order, combined filters, case differences, normalization, ordinary cursor continuation, insertion before an anchor, offset duplication and missing-anchor behavior. Each expected ID list is written independently from the fixture. No expected result is obtained by calling the same helper a second time with an equivalent query.

The tests intentionally include an empty page with a positive total after anchor deletion. That is a characterization of current behavior. A proposed stale-cursor error would require changing the contract and corresponding expected result through a reviewed implementation task. The documentation expansion does not apply that repair.

## Funnel evidence

The runner checks exact reached counts and fractions for the eight-application cohort, including the unknown stage. It checks a backward move and a reordered stage configuration. These cases distinguish a current-rank projection from an ever-reached historical funnel. An implementation that merely returned the number of applications at each exact stage would fail the cumulative-count oracle.

Empty population behavior is also checked: conversion values become zero rather than dividing by zero. This local result does not establish what an empty report workspace should say to the user. Product copy and API cohort selection remain separate integration questions.

## Duration evidence

The runner checks completed intervals for repeated visits and confirms the final open stage is absent. It also executes the mixed-offset counterexample. That counterexample is useful because it challenges an otherwise plausible assumption that sorting ISO-looking strings always means sorting instants.

The fixture's valid normalized UTC case and its deliberately mixed case should remain separate. A normal-path invariant can be valid under normalized timestamps while a direct-helper characterization exposes what happens outside that precondition. The report should communicate both without claiming an observed production incident.

## Review the oracle itself

Ask a partner to recalculate one result without opening the runner. If the two expectations disagree, identify the definition that differs: text phrase matching, tag intersection, cursor anchor, funnel denominator, stage rank or interval attribution. These are semantic choices, not merely coding syntax.

Change one fixture field and predict which assertions should change. Moving c5's creation date affects order and cursors. Changing its source affects filtered membership. Moving an application backward affects the current funnel but does not rewrite its supplied activity history. Adding a final activity closes the previously open interval and opens another. This exercise checks whether the learner understands dependencies between data and results.

## Transfer task

Prepare a report proposal that shows candidate count, funnel conversion and completed-stage duration together. Define the population for each metric and explain whether the denominators match. The same screen can display internally correct numbers that describe different cohorts. A shared heading such as hiring performance does not make those populations equivalent.

Include an evidence ledger with one row per metric. Name the helper behavior already executed, the caller-level population selection still requiring a test, and the UI label needed to avoid overstatement. This is the final distinction the workbook teaches: correct arithmetic, correct population and clear interpretation must all agree before a report is trustworthy.

[Workbook index](README.md) · [Worked answers](answers.md)
