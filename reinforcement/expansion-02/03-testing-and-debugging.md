# Tests that reject a plausible wrong implementation

## Scenario: a recruiter loses a note

Baseline fields are name Ada, email old@example.test, note Call Monday. The user changes note to Call Tuesday. A refetch supplies name Ada Lovelace, email new@example.test, note Call Monday. The draft unexpectedly returns to Call Monday. Reproduce with a controlled refetch promise and assert the visible textarea value, not only the query cache.

Now let the server also change note to Email first. The desired behavior is no longer a silent merge: the lab keeps Call Tuesday and reports note as conflicting. Test the simultaneous-same-value case separately so the UI does not report a conflict when both actors independently agreed.

## Scenario: retry creates confusing submission state

A careers POST commits, but the connection drops before the receipt response. A generic wrapper retries with a new key. List the observations needed to distinguish a duplicate write from a duplicated receipt or a UI-only duplicate. Do not label every double notification a duplicate database row.

Build a policy test for a transient GET and an uncertain POST. Then design the real submission integration test around the existing idempotency contract. A policy returning retry=false for POST is not itself a complete recovery experience.

## Investigation method

Start with two competing hypotheses. For each, predict an observation that would be different if it were true. Inspect the smallest relevant boundary before editing. Preserve the original failing input and record whether you observed a symptom, reproduced a mechanism, or merely reasoned about it.

Build three layers of evidence: a pure contract case; the real module or adapter with controlled dependencies; and one user-visible or database-visible outcome. State explicitly which layers you ran. Avoid replacing the boundary under investigation with a mock that already assumes the desired answer.

For timing cases, control a clock or promise rather than sleeping. For data cases, include at least two organizations or two independent entities where relevant. For mutation cases, assert both the returned outcome and unchanged unrelated state. Include a negative test that would reject the tempting shortcut named in the scenario.

After the first passing fix, introduce one small wrong variation in your own lab solution, run the relevant check, and revert only that variation. Keep the failing assertion as evidence that the test can detect the mechanism. Do not seed defects in the application's main working tree.

Write a short handoff: symptom; reproduction input; confirmed cause or remaining hypotheses; smallest change; tests actually run; remaining integration risk. A reviewer should be able to resume without reading your entire chat history.
