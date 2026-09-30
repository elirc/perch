# 2. Treat a cursor as an observation of a changing list

Use the six-candidate dataset from chapter one and the current [search implementation](../../../packages/shared/src/search.ts). Its cursor is the text combination of the last candidate's createdAt and ID separated by a vertical bar. The next request searches the newly filtered array for that exact anchor. This is an anchor-based continuation over current data, not a retained historical snapshot.

## First traversal

Request offset zero and limit two with no filters. The first page contains c6 and c5, total six, and a next cursor identifying c5. Follow that cursor with the same filters and limit. The second page contains c4 and c3. Follow the new cursor to obtain c2 and c1. The last page has no next cursor because there are no further filtered rows.

Write page items, offset, total and next cursor for every step. The returned offset is the computed starting position in the current filtered array. It is not an immutable count of rows seen across all previous requests. If the dataset changes, the anchor's index can change as well.

## Insert before the anchor

After reading the first page, insert c7 with a newer creation timestamp. The current order is now c7, c6, c5, c4, c3, c2, c1. Continuing after c5 still produces c4 and c3. The returned offset becomes three because c5 now occupies index two.

Compare an offset-only second request using offset two. It starts at c5 and returns c5 and c4, repeating a row the client already saw. This example explains one benefit of anchoring after a known row. It does not prove stable traversal under every kind of mutation, because the anchor itself may disappear or leave the filter.

## Delete the anchor

Start again from the original first-page cursor, then remove c5. The function cannot find the exact cursor in the newly filtered array. With a supplied but missing cursor, it returns an empty items array. The total still reflects the current filtered population, and the computed start is zero because findIndex returned minus one before the increment.

This can produce an empty page with a positive total. That output is a current characterization, not a contradiction in the arithmetic. It communicates less recovery information than a dedicated stale-cursor result would. A future UI or API policy should decide whether to restart, show a warning, or request a new snapshot.

Do not silently interpret every empty page as the end of a valid complete traversal. The client needs enough context to distinguish a genuine final page from a missing anchor if the product promises complete enumeration.

## Change filters while retaining the cursor

The anchor is looked up after filtering. If a new filter excludes c5, the old cursor is missing even though c5 still exists in the original candidate array. A saved view or browser component that changes text, source or tags should consider resetting pagination. The helper does not automatically know whether the caller intended a fresh query or continuation.

Use a filter selecting careers while retaining c5's referral cursor. Predict the empty page and the filtered total. Then propose a request contract that binds the cursor to query identity. A signed or opaque cursor can include a query fingerprint, but that is a design proposal requiring validation and versioning, not a property of the current string cursor.

## Change the anchor's sort field

If c5 remains present but its createdAt text changes, its current cursor string differs from the previous one. The old anchor again becomes unfindable. This is why a supposedly immutable sort field matters to pagination semantics. If creation timestamps are immutable in a repository or API, prove that at the relevant boundary rather than inferring it from the field name.

Tied timestamps use ID as a secondary ordering key. That makes the fixture deterministic, but it does not freeze a snapshot. New candidates with tied timestamps can appear before or after an anchor depending on ID order. Enumerating a live list and exporting a complete historical cohort are different operations.

## Exercise and design decision

P1: compute three ordinary pages, the second page after a new c7, the offset-only comparison and the missing-c5 result. Include offset and total, not just item IDs.

P2: reuse the first cursor with a careers filter. Explain why an empty result does not imply no matching candidates exist. Write a user-facing recovery message and a client-state reset rule.

P3: propose an export contract. Choose either a documented live traversal with duplicate/missing-row handling or a stable server-side snapshot. Name the evidence and storage needed for your choice. The current helper supplies neither a historical snapshot token nor proof of complete export under arbitrary edits.

[Workbook index](README.md) · [Worked answers](answers.md)
