# 09. Bulk commands, CSV, and partial outcomes

Read [bulk functions](../../packages/shared/src/bulk.ts), [their tests](../../packages/shared/src/bulk.test.ts), and the bulk-stage and CSV routes in [app.ts](../../apps/api/src/app.ts). This chapter distinguishes a command field named idempotencyKey from an implemented replay mechanism, and a row labeled accepted from a persisted candidate.

## Deduplication happens before the bound

validateBulkCommand creates a Set from applicationIds and converts it back into an array. It then requires a truthy idempotency key and between one and one hundred unique application identifiers. The returned command contains the deduplicated identifiers and preserves the other fields.

This is a unique-item bound, not necessarily a bound on the length of the original duplicated array at this function boundary. A command with many repeated copies of one identifier has one unique identifier after normalization. The route schema may impose additional input constraints, so inspect that schema before making an endpoint-level maximum-size claim.

Set preserves the first occurrence order for these values. That order becomes relevant because the selected route processes application identifiers sequentially. A test with A, B, A should expect the normalized order A, B, not an arbitrary sorted order. Sorting would be a behavior change if users depend on processing order or if later items fail.

## An idempotency field is not a replay store

The bulk route validates the command, loops through its identifiers, and returns the supplied idempotency key with per-item results. The selected handler does not use that key to look up or store a prior command outcome. This differs from CareersService's explicit map of promises.

Therefore, do not call the bulk operation idempotent solely because its input and output contain a key with that name. A repeated stage move can encounter an already-current-stage error, a version conflict, or a changed application state. A durable replay proposal would need a command identity, payload identity, per-item outcome storage, and a recovery policy.

A good source exercise compares the two implementations directly: one has actual lookup and insertion behavior, while the other carries metadata through the response. The difference is observable in code without inventing a runtime incident.

## Sequential processing creates partial outcomes

For each identifier, the route awaits recruiting.move. If it returns a transition, the route appends a succeeded result. If it returns undefined, it appends a failed result with the selected not-found message. The loop then continues for the next identifier.

If recruiting.move throws, the shown loop has no per-item catch around that call. Earlier successful moves may already be saved, and later identifiers may never be attempted. That is different from the undefined path, which produces a failed row and continues. A test must distinguish missing object from a domain or repository exception.

Use three applications A, B, and C. Let A succeed, B return undefined, and C succeed: the expected result list contains three rows. In another controlled fixture, let B throw after A succeeds: the handler does not reach C through the shown loop, and A's earlier mutation remains unless another boundary supplies rollback. The selected route contains no transaction around the batch.

## Choose batch semantics explicitly

One proposed contract is best effort with a result for every item, including caught domain failures. Another is all-or-nothing with a transaction and preconditions across the full set. A third is a durable asynchronous job with resumable per-item states. These contracts differ in latency, recovery, and user expectations.

Do not implement best effort by catching every exception indiscriminately and labeling it a business rejection. Infrastructure failures may make subsequent work unsafe or outcomes uncertain. A design should classify known validation failures, missing objects, version conflicts, and unexpected failures, then state whether each stops or continues the batch.

A replay record also needs to distinguish completed items from items whose outcome is unknown after a timeout. Re-running every item can turn a partial batch into a confusing mix of duplicate attempts and already-in-stage errors. The useful artifact is an item-level state machine with a clear retry owner.

## CSV parsing is a state machine

The parser tracks whether it is inside a quoted field, accumulates field text, recognizes doubled quotes inside quoted fields, splits unquoted commas, and handles line endings. It treats the first record as headers and maps later fields to those names, using generated column names when a row has more fields than headers.

A worked trace for a quoted comma should show that the comma becomes part of the field while quoted is true. A doubled quote contributes one literal quote and advances past its partner. An embedded newline inside a quoted field becomes content rather than a record boundary. These mechanics are encoded in the selected function and corresponding round-trip examples.

Do not assume the parser rejects every malformed CSV input. The selected code does not visibly throw for an unterminated quoted field at end of input. Duplicate headers can also affect the resulting object because Object.fromEntries uses keys rather than preserving multiple same-named columns. A robust import contract should decide how to handle such cases rather than treating any parsed object as validated data.

## Export escaping has a defined trigger

The exporter quotes fields containing a quote, comma, or newline and doubles embedded quotes. It joins headers with commas and rows with newline characters. A carriage return without a newline is not included in the shown escaping regular expression, which makes it a useful explicit round-trip boundary to inspect.

The existing property test generates strings and asserts round-trip behavior, while an example test covers quoted commas, quotes, and embedded newlines. These tests were read, not executed in this installment. A named property can be broader than the cases a particular run reaches, so an explicit carriage-return example would make that boundary reproducible rather than relying only on random generation.

CSV correctness also depends on its intended consumer. A plain data interchange contract and spreadsheet interpretation can impose different requirements. This course does not claim the exporter performs spreadsheet formula neutralization; no such transformation appears in the selected escape function. A future spreadsheet-focused requirement should be stated and tested separately with synthetic values.

## Import acceptance does not create candidates here

The selected import route parses CSV and returns a row-level accepted or rejected result based on truthy name and email fields. It does not call recruiting.createCandidate in that handler. Therefore, accepted means accepted by this preview validation path, not persisted as a candidate.

This is an especially important user-interface contract. A button labeled import complete would imply more than the selected route does if the client treats these results as final persistence evidence. A proposed two-step import flow could preview validation, obtain confirmation, then execute a bounded durable import command with per-row outcomes.

The preview's name-and-email presence check is also weaker than the shared candidate constructor and public application schema. Whitespace-only or malformed values require explicit decisions at the persistence boundary. Do not equate nonempty CSV cells with valid domain entities.

## Independent exercises

Exercise PC09-A: normalize A, B, A and compare unique-item bounds with original request length. Explain why echoing an idempotency key does not implement replay.

Exercise PC09-B: trace a three-item batch with an undefined middle result, then with a thrown middle operation. Record earlier state, later calls, and response evidence. Propose one coherent retry contract.

Exercise PC09-C: trace quoted commas, doubled quotes, embedded newline, and a carriage-return-only field through parse and export. Distinguish preview acceptance from persistence and propose two explicit malformed-input tests.
