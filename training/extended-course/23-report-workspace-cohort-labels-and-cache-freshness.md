# 23. Report workspace cohort labels and cache freshness

Read [ReportingWorkspace](../../apps/web/src/ReportingWorkspace.tsx), [reporting functions](../../packages/shared/src/reporting.ts), and the funnel route in [app.ts](../../apps/api/src/app.ts). The earlier reporting chapter established rank-based arithmetic. This module studies how that arithmetic becomes a caption, percentage, and cached query in the UI.

## The job identifier drives the query

The workspace stores a jobId string from an input. The query is enabled only when that string is truthy, and the key contains funnel and jobId. The request URL encodes jobId as a query parameter and uses the session token in a bearer header while hardcoding the demo organization.

A whitespace-only string is truthy and can trigger a request unless another layer rejects or normalizes it. The UI does not select from a known job list in this component. A proposed control can use an authorized job picker or trim and validate input, but server object binding remains necessary.

The query key does not include organization or session identity in the selected code. As with other workspaces, whether this creates stale cross-session behavior depends on query-client lifetime and navigation. A controlled session-switch experiment should establish that context rather than treating the key omission as a completed runtime finding.

## The caption has a fallback before data exists

The table caption displays a starting cohort of report.data?.cohort or zero. Before a job is selected or before data arrives, zero can appear even though no report has been calculated. The component also shows a loading status when isLoading is true, but the table remains part of the rendered structure.

A proposed presentation can distinguish not requested, loading, empty valid cohort, failed request, and loaded data. A true zero cohort is a meaningful result; absence of data is a different state. A test should assert both the caption and row state for each category.

This distinction mirrors the course's evidence discipline. A missing value should not be silently converted into a business fact merely because zero is convenient for rendering. The API can return zero explicitly when the cohort is empty, while the UI can use a neutral not-yet-calculated message before that response.

## Percentage rounding hides some precision

The UI multiplies conversionFromStart by one hundred and rounds to an integer. Two different fractions can therefore display the same percentage. That is a presentation choice, not necessarily a defect, but the report contract should make the underlying denominator available so users can interpret small cohorts.

For example, one of three and thirty-three of one hundred can both display thirty-three percent while representing different evidence. A fixture should compare displayed percentage, reached count, and cohort together. Do not judge report correctness from the rounded percentage alone.

A proposed tooltip or secondary text can show numerator and denominator without overwhelming the main table. Accessibility tests should ensure that the same information is available to nonvisual users rather than hidden only in a mouse hover.

## Current rank is not historical conversion

The caption says conversion from the starting cohort, while the pure function counts current ranks at or beyond each stage. A user may interpret reached as historical visitation unless the product explains the model. The source-bound lab establishes the actual rank and denominator behavior, including unknown-stage rows in the cohort.

A presentation repair can label the report as current pipeline position or add a definition. A historical conversion feature would require different inputs and calculations, not only a renamed caption. Keep content clarification separate from algorithm change.

A controlled example with a backward move is useful in user testing: an application previously at Interview now at Applied lowers later-rank counts under the current model. Ask whether that matches the question the recruiter wants answered before choosing a redesign.

## Data freshness is not automatically tied to mutations

ReportingWorkspace's query key is independent of the application and stage keys invalidated by PipelineBoard. The selected move and reorder success callbacks do not explicitly invalidate funnel queries. Query-library refetch defaults may update data under some lifecycle events, but the shown source does not establish immediate report refresh after every mutation.

A proposed invalidation map should list which commands affect each report. Application creation, stage movement, pipeline reordering, and stage removal can all change current-rank results. Offer changes may not affect this particular funnel unless the report contract expands.

A component integration test can load a report, perform a controlled stage move, and inspect whether the report query runs again under the chosen design. The test should use the same query client and explicit defaults so the result is reproducible rather than dependent on window-focus behavior.

## Report errors should retain context

The query function checks response.ok and throws a generic Report failed error. The component shows a generic alert. It does not expose whether the job was invalid, authorization failed, or the server returned an unexpected error. A richer transport contract could preserve a sanitized category and support the appropriate next action.

When an error follows previously loaded data, decide whether old rows remain visible and how they are labeled. Query-library defaults and configuration influence data retention, so a source-only claim should remain conditional until the component is exercised. The desired contract should make stale data explicit rather than silently presenting it as current.

A user changing from J1 to J2 should not see J1's cohort labeled as J2 without context. Query identity normally separates these keys, but placeholder-data options or future refactors can alter the behavior. Include a late-response and key-change test when implementing a shared report component.

## Scope and cost evidence travel with the metric

The server returns an evidence object identifying the in-memory teaching scope and a declared repository-call count, but the frontend response type in this component includes only cohort and stages. The UI does not display that evidence object. A product-oriented view need not expose implementation details, but a learning or diagnostic view can retain them separately for review.

Do not present the declared count as measured database work. A real adapter can perform different internal operations, and the browser only sees the response. Performance evidence should come from instrumentation appropriate to the layer, while the report's user-facing definition focuses on cohort and metric meaning.

A maintainer handoff can include both: a concise user definition and a technical evidence note. Keeping them separate prevents implementation jargon from cluttering the recruiting workflow while preserving honest engineering claims.

## Independent exercises

Exercise PC23-A: specify not-requested, loading, empty, failed, and loaded report states, including caption wording and accessible numerator/denominator information.

Exercise PC23-B: calculate two different fractions that round to the same percentage and explain the current-rank limitation using a backward-move fixture.

Exercise PC23-C: design a mutation-to-report invalidation map and a controlled freshness test. Keep cache identity, user-visible metric definition, and measured performance evidence distinct.
