# 06. Search order, cursors, and browser state

Read [search functions](../../packages/shared/src/search.ts), [search tests](../../packages/shared/src/search.test.ts), and [CandidateSearch](../../apps/web/src/CandidateSearch.tsx). The current browser component has immediate text updates and cursor reset; it does not contain the historical debounce timer described by an older training incident. This chapter teaches the current code and uses debounce only as a clearly proposed future exercise.

## Understand the filtering predicate

searchCandidates normalizes query text by trimming and lowercasing it for comparison. It searches a concatenation of candidate name, email, and resume text. Source filtering uses exact equality when a source value is supplied. Tag filtering requires every requested tag to appear in the candidate's tags.

These are different matching contracts. Text is case-insensitive substring matching after trimming the query. Source and tags are not lowercased by this function. A test should include a mixed-case source or tag only if it intends to examine that exact distinction. Do not assume all filters share text-search normalization.

The filters combine with logical AND. A candidate matching the text but not the source is excluded. A candidate with one of two requested tags is excluded because the tag condition uses every. An empty tag list does not restrict results under the selected condition. Write a truth table before choosing realistic resume paragraphs, so language complexity does not hide the Boolean structure.

## Establish total order before pagination

The filtered candidates are sorted by createdAt descending and then identifier descending using localeCompare. The identifier tie-breaker matters when two candidates share a timestamp. Without a deterministic tie-breaker, page boundaries can change unpredictably when equal-time rows are reordered.

For a fixture, use three candidates with the same timestamp and identifiers A, B, and C. Under a simple consistent locale ordering for those characters, predict descending identifier order. Then use distinct normalized timestamps to show that time takes precedence over identifier. If your test depends on locale-sensitive characters, make that environmental assumption explicit rather than silently treating every string comparison as byte order.

The code sorts the array produced by filter, not the original input array directly. A test can verify that the input array's element order remains unchanged while the returned page follows the sort. That is a useful immutability observation, but the candidate objects themselves are still shared values; this function does not deep-clone every candidate.

## Cursor identity includes time and identifier

The cursor is built from createdAt, a separator, and id. When a query supplies a cursor, the function searches the filtered sorted collection for an exact cursor match. It begins after that matching row. Without a cursor, it begins at the requested offset.

This is not a database keyset query that compares a cursor tuple directly against an index. The selected implementation searches an in-memory filtered array for the exact row. That distinction matters when the cursor row is removed or no longer matches the filters. If no matching row is found for a supplied cursor, the selected function returns an empty items array.

The returned offset in that missing-cursor case is derived from cursorIndex plus one, which becomes zero. The total still reflects the size of the current filtered collection. An empty page with a nonzero total is therefore possible under this invalidated-cursor path. A client should not infer that no matching candidates exist solely from the empty items array.

## Work through insertion and deletion

Start with candidates C3, C2, and C1 in descending order and a page limit of two. The first page contains C3 and C2 and a cursor for C2. Insert newer C4 before requesting the next page with that cursor. The function finds C2 in the new sorted collection and returns the rows after it, so the next page contains C1 rather than repeating C2.

The existing search test covers this insertion pattern. Reading a test establishes that the case is encoded in the repository; it does not mean the test was executed during this course authoring. The course report distinguishes inspected tests from commands actually run.

Now remove C2 before the second request. The exact cursor no longer exists, so the selected function returns no items. This differs from a tuple-comparison cursor design, which might still find rows older than the stored tuple. Neither behavior should be assumed without reading the implementation. A product proposal should decide whether an invalidated cursor means restart, error, or continuation by ordering value.

## Filter changes invalidate cursor meaning

A cursor identifies a position within the filtered result sequence, not a universal page number. If the text or tag filter changes and excludes the cursor row, continuing with the old cursor can produce the missing-cursor behavior. The current CandidateSearch component resets cursor to the empty string whenever the text input changes.

That reset is a source-visible response to one kind of query change. If future source, tag, organization, or sort controls are added, their relationship to cursor state must also be defined. The useful invariant is that a cursor is used only with the query context that gives it meaning, unless the server defines a broader contract.

normalizeCandidateQuery deduplicates tags, clamps offset to at least zero, and clamps limit between one and one hundred with a default of twenty-five. It preserves supplied truthy text, source, and cursor values rather than performing all search normalization there. This split means normalization and evaluation should be tested separately.

## Read the browser query identity

CandidateSearch keeps text and cursor in React state and constructs a URL with text, optional cursor, and limit ten. Its query key contains candidate-search, text, and cursor. The query function reads session.token for the authorization header and uses a hardcoded demo organization path in the selected component.

The query key does not include session identity or organization identity in the inspected code. That is a source-derived cache-scope question if the same query client and mounted component can span session changes. It is not proof of a demonstrated cross-user disclosure. A controlled browser test would need to establish component lifecycle, query-client lifetime, cache behavior, and the exact session transition.

A proposed design can include a stable organization and user scope in the key or clear relevant cached data on session changes. Decide the intended session lifecycle first. Adding token text directly to visible diagnostic output or persisted keys is not necessary for a teaching example; use a stable nonsecret identity when appropriate.

## Loading, errors, and page controls

The component shows a loading status from isLoading and an error alert from isError. It renders available page items, disables First page when cursor is empty, and disables Next when nextCursor is absent. These controls reflect the currently supplied query result rather than an independently stored page count.

A UI test should verify text input resets pagination, next-page navigation uses the returned cursor, and errors are presented accessibly. It should also define what happens to previously displayed data during a failed subsequent request according to the actual query-library configuration. Do not invent that behavior from the component alone if defaults or provider settings influence it.

The historical timer-leak exercise should remain a separate branch or disposable proposal. If you add a debounce lab later, specify timer ownership, cancellation on unmount, query-key timing, and cursor reset. Current source has no timer to clean up in this component, so claiming a present timer leak would be misleading.

## Independent exercises

Exercise PC06-A: create a filter matrix covering text, source, two tags, and empty tags. Add timestamp ties and predict exact page order with a stated comparison assumption.

Exercise PC06-B: calculate first and second pages for insertion before the cursor, deletion of the cursor row, and a filter change excluding the cursor. Explain why total and items length can diverge without arithmetic error.

Exercise PC06-C: design a browser test for text-change cursor reset and a separate session-change cache-scope experiment. Mark a debounce implementation as a future proposal and explain why historical incident text is not current-source evidence.
