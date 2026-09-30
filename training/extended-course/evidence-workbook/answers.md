# Worked answers and review guidance

Attempt the workbook before reading this guide. The answers distinguish the actual helper's calculation from a proposed product contract. All fixtures are synthetic. The executed runner covers the local search and reporting functions; caller authorization, API validation, database selection and browser behavior require their own evidence.

## Search S1

Padded TypeScript text returns c6, c5, c3 and c2, total four. Source referral returns c5, c3 and c1, total three. Required tags staff and remote return c6, c3 and c1, total three. Combining TypeScript, referral and both tags returns only c3, total one. Uppercase tag Staff returns only c2. Uppercase source Referral returns no rows because the fixture sources use lowercase referral.

The critical distinction is per-field normalization. Text is trimmed and lowercased at search time. Source equality and tag membership remain case-sensitive. An answer claiming all filters ignore case has transferred the text rule to unrelated predicates. An answer using OR between required tags has changed every to some and would incorrectly include c5.

The fixture also establishes deterministic tie ordering: c3 precedes c2 when both have the same createdAt text. The implementation uses descending ID text as the secondary comparison. Names and resume relevance do not affect that order.

## Search S2 and S3

TypeScript systems matches c6 because the complete phrase appears in its resume. Systems TypeScript matches none. The helper does not independently search both tokens in any order. A whitespace-only query filters no rows because trimming leaves an empty string. The email fragment c3@example.test matches c3 through the concatenated searchable text.

Normalizing offset minus four produces zero. Limit five hundred becomes one hundred. The tags become staff and Staff: exact duplicate strings are removed, while case variants remain distinct. Padded text remains padded in the normalized query object even though search later trims it for matching.

Fractional and nonfinite numeric values deserve separate boundary tests. The local normalizer applies Math.max and Math.min but does not establish an integer-only, finite-number HTTP contract. A proposed API test should send those values through the actual parser and assert its response. A direct-helper observation cannot substitute for that route test.

## Pagination P1

The ordinary pages are c6/c5 at offset zero, c4/c3 at offset two and c2/c1 at offset four. Each reports total six. The first cursor identifies c5 and the second identifies c3. The final page has no next cursor.

After c7 is inserted before all existing rows, continuation after c5 still returns c4/c3. Its offset is now three and total is seven. Offset-only pagination at offset two returns c5/c4, repeating c5 from the original first page. This is the concrete distinction the fixture is designed to expose.

Deleting c5 makes the original cursor unfindable. The current helper returns no items, total five and offset zero. That combination is possible because missing-anchor handling forces an empty page while total is calculated from the entire filtered list. It should not be mislabeled as proof that the list has been fully traversed.

## Pagination P2 and P3

Using the c5 cursor with a careers filter gives no items and total three. The matching candidates are c6, c4 and c2, but none equals the referral anchor. Resetting cursor and offset when query identity changes is a reasonable client proposal. A more explicit server contract could distinguish stale or incompatible cursors, but that is not the current helper's result type.

A useful user-facing message would explain that the result set changed and offer to restart from the first page. It should not say there are no matching candidates while displaying a positive total. The exact interaction should preserve any user selection according to a declared selection policy.

For a stable export, a snapshot design needs an identity for the selected population and a way to preserve or reproduce membership during traversal. A live-list design needs a documented treatment of inserts, deletes, duplicates and missing anchors. Either can be defensible if the product promises the corresponding behavior. The current pure helper alone proves neither complete historical export nor a recovery protocol.

## Funnel F1

Baseline counts are Applied seven, Screen five, Offer three and Hired two. Divide each by eight, giving 87.5%, 62.5%, 37.5% and 25%. Application F is included in the supplied cohort but has no rank in the stage map. A suitable tooltip says one application refers to a stage outside this configuration and remains in the cohort denominator.

Do not silently change the denominator to seven while presenting the same metric name. Excluding incompatible applications could be a deliberate policy, but it changes all conversions and must be disclosed. An unclassified count can make the data-quality issue visible without pretending those applications vanished.

## Funnel F2 and F3

Moving D backward to Applied yields seven, four, two and one. Reordering Offer before Screen with the original applications yields Applied seven, Offer five, Screen four and Hired two. These changes follow current rank and configuration. They do not establish which stages any application visited historically.

A proposed ever-reached report would retain membership in a reached-stage set after a backward move, subject to an explicit reset policy. It would need event history or another durable record of visits, a cohort definition and stage-configuration versioning. An application that reached Hired and then returned to Applied is a discriminating fixture: the current helper removes it from later cumulative counts, while an ever-reached contract would generally retain those visits.

The caller must also supply the intended job and organization population. The helper does not authorize candidates or filter application ownership. A pure calculation can be correct for the wrong input population, so an integration test must verify population selection separately.

## Durations D1

Application A contributes Applied 3,600,000 milliseconds, Screen 7,200,000, Offer 3,600,000 and Screen another 1,800,000. B contributes Applied 900,000. C contributes no completed interval. Hired for A, Screen for B and Offer for C remain open because no following event closes them.

Applied's mean is 37.5 minutes, Screen's is seventy-five and Offer's is sixty. The mean of those stage means is 57.5. The pooled interval mean is fifty-seven because all five intervals sum to 285 minutes. State whether the unit of observation is stage, completed visit or application before comparing these numbers.

The two Screen values belong to one application. They are not two unique candidates. A report counting array length as distinct applications would overstate its population. A per-application report needs identity retained alongside intervals or aggregation before those identities are discarded.

## Durations D2 and D3

The mixed-offset fixture sorts the 09:00 UTC string before the 10:00 plus-two-hours string. Parsed instants then run from 09:00 UTC backward to 08:00 UTC, producing negative 3,600,000 milliseconds attributed to Screen. Uniform normalized UTC text is a useful precondition for the ordinary fixture, but its enforcement must be verified at the event-generation boundary.

For a per-application total-time proposal, retain application ID, stage ID, entry instant, exit instant and whether the visit remains open. Sum repeated completed visits under the chosen stage identity. Decide whether open time is excluded, measured to a report timestamp or shown separately. Each option affects comparability and should appear in the report definition.

## Final review

A strong submission provides independent tables, preserves the difference between current characterization and proposed policy, and names the missing integration evidence. It does not infer historical funnel progression from current stage rank or complete export from one successful cursor traversal. The learner passes when they can explain a correct local calculation and still ask whether the population and user-facing label make that calculation meaningful.

[Workbook index](README.md)
