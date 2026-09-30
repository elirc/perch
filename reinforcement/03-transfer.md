# Transfer the idea into Perch

## A focused search regression

Use the actual `CandidateSearch` query behavior. Write a component-level test with two controlled promises: search A begins, search B begins, B resolves first, A resolves last. Assert the final visible rows belong to B. Add a second test where A fails late. Do not use arbitrary sleeps; resolve promises in the intended order.

Add explicit tests for zero results versus request failure, and for a search change resetting pagination. If the installed React Query behavior already handles the stale response correctly, preserve it and keep the regression test. Do not replace the library with the lab reducer.

For an optional follow-up, define how the search cache should behave across a session change. Verify the actual auth and query-client lifecycle first. A mocked header alone does not establish that private cached results are cleared.

Completion: two reverse-order tests, one empty/error distinction, one pagination-reset check, and a short explanation of what Query's key gives you that debounce does not.

## Review a proposed change

An agent fixes flicker with a 300 ms timeout and says “requests are now ordered.” Ask it to prove completion ordering. Another agent puts every query under `['candidate-search']` to improve cache reuse. Explain what happens to text, cursor, and context identity. Review behavior through tests rather than asserting all caches are unsafe.

## Evidence boundary

Work in your own practice branch or isolated workspace and inspect existing changes first. Do not switch or reset the owner's working tree. Describe any uncommitted source your exercise depends on; a worktree from HEAD does not include it. Use the existing package scripts after reading their targets. Run one repository at a time, with disposable fixtures for data tests. The authoring pass supplied exercises, not these application changes.

For a TS repository, sketch the input/output types and one discriminated union before implementation. Name which invalid input still needs runtime validation. For GitJira's JS code, use its existing JSDoc/shared-schema conventions instead of converting the app to TypeScript.
