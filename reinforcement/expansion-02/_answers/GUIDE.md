# Sealed reasoning guide

Attempt both labs and write the investigation hypotheses before reading. These answers concern only this expansion, not the existing Opus incidents.

## Draft reconciliation

Compare each field with its own baseline. If the draft still equals baseline, accept the incoming value. If the draft changed, preserve it. Report a conflict only when incoming also changed from baseline and differs from the draft. For the recruiter example, the new name/email are accepted and Call Tuesday remains. A server note of Email first creates a note conflict.

The reference creates new result objects and compares a fixed primitive field set. It neither mutates the inputs nor handles arbitrary nested structures. It also does not authorize a write or prevent a later server race. The final save still needs the application’s version or conflict contract.

## Retry decisions

Read retries are allowed only for GET/HEAD, a specified transient status, and fewer than two previous retries. Base delays are 250 then 500 milliseconds. A provided valid retryAfterMs can increase the delay, subject to the exercise's 30000 ms cap. Other methods stop because this small function has no evidence that repeating them is safe.

That stop result does not mean POST is inherently never retryable. A correctly designed idempotent submission can support retries, but it needs a stable operation key and server enforcement. This model intentionally lacks those guarantees.

## Debugging evidence

Observe the actual textarea after refetch to catch draft replacement. Separately inspect query results to distinguish a cache problem from an editor-state problem. For lost receipts, check the persisted application and the idempotency record before counting user-visible messages as database writes.

## Compare mechanisms, not spelling

For each difference from the reference, classify it as another valid implementation, a violated contract, or an assumption absent from the exercise. Show a concrete input for the second category. If you cannot produce one, do not call a stylistic preference a correctness defect.

Return to the application source before adopting a model. The reference deliberately omits infrastructure guarantees that would require browser, database, or provider evidence. It is an executable explanation, not a production patch.
