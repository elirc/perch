# Foundations: Async UI state and stale-response protection

## Draw the timeline

Read `CandidateSearch.tsx`. Find the typed search text, cursor, query key, fetch URL, and status rendering. Write what resets the cursor and why the cursor cannot safely be reused for different search text. Observe that the query key includes text and cursor; do not assume a hand-written reducer is needed in the real component.

On paper, start request 1 for `ad`, start request 2 for `ada`, resolve request 2, then resolve request 1. Which response is allowed to own the screen? Now replace the final success with a failure. Should the older failure replace the latest success?

Debounce reduces the number of starts. It does not by itself prove that an old response cannot arrive late. Cancellation saves work when honored, but response ownership should not depend on every transport honoring cancellation.

## Enumerate UI states

Make rows for initial idle, first load, success with results, success with zero results, failure, and a new search after prior success. For each, choose visible content, status text, and available actions. The lab intentionally clears rows on each start; compare this with a product that deliberately keeps previous data. Either product choice needs explicit stale-data labeling and tests.

## Read a second boundary

In `CareersPage.tsx`, compare mutation pending/error/success with search query state. A form submission has side effects; a search generally does not. Explain why blindly applying the same retry advice to both is unsafe.

Finally, list the values used by the search request that are absent from the query key. Determine whether account or organization changes are possible in this demo, and how query cache lifetime is controlled. A missing key dimension is a review question; prove its reachability before calling it a reproduced leak.

## Before you code

Write one prediction you are least sure of and name the smallest observation that would settle it. Distinguish a fact you read in source from behavior you actually ran. Use the source map in [README](README.md) to check the exact files.
