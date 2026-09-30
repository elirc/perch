# Perch search and reporting evidence workbook

Work from fixed synthetic datasets to independent predictions, then compare them with the actual pure helpers. This route complements the main course's service, repository and browser lessons.

1. [Candidate search fixtures](01-candidate-search-fixtures.md): text phrases, exact source equality and required-tag intersection.
2. [Pagination histories](02-pagination-histories.md): insertion, missing anchors, query changes and export contracts.
3. [Funnel denominators](03-funnel-denominators.md): current stage ranks, unknown stages, backward moves and configuration changes.
4. [Duration accounting](04-duration-accounting.md): repeated visits, open intervals, weighting and timestamp representations.
5. [Source lab and review](05-source-lab-and-review.md): scope, independent oracles and transfer to a report proposal.

[Separate worked answers](answers.md) · [Actual-source runner](lab/workbook.mjs) · [Main course](../README.md)

The runner passed **36 assertions** using Node's TypeScript stripping mode. Run `node --experimental-strip-types lab/workbook.mjs` from this directory. It imports the actual search/reporting helpers and uses built-in assertions; no dependencies are installed and application source is unchanged. This is not static typechecking or API, database, browser, or authorization verification.

The mixed-offset duration and missing-cursor cases characterize current helper behavior. Proposed stronger reporting and export contracts remain learner design work.
