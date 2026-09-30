# Transfer workbook: Perch

Complete one variation per short session. Write your first answer without an agent or answer key, then revise it after checking source or running a small experiment. For each variation, supply a concrete input, predicted result, invariant, and test boundary. A paragraph repeating a general principle does not complete the exercise.

## Variation 1: Same edit twice

Both user and server replace an old email with exactly the same new email. Predict the merge and explain why simply testing “both changed” over-reports conflicts. Add the equality case to a field-level test.

## Variation 2: Normalization timing

The user types a trailing space while the server trims it. Decide whether the raw draft should preserve typing and whether semantic equality should ignore the space. Name the field where that policy would be dangerous.

## Variation 3: New record selected

The editor switches from candidate A to B while A has unsaved changes. Explain why merging B into A’s baseline is invalid. Define a navigation/discard decision before discussing request cancellation.

## Variation 4: Retry budget exhausted

A read keeps returning 503. List each permitted delay and the final visible outcome under the lab policy. Explain why a bounded retry still needs a user-visible terminal state.

## Variation 5: Header too large

A server supplies a Retry-After delay longer than the model’s cap. Explain the difference between clamping for the exercise and deciding whether a real request should instead be deferred or abandoned.

## Variation 6: Uncertain receipt

The application row exists but the browser never received its ID. Design a recovery lookup using the actual submission contract. Explain which identifiers are stable and which must not be regenerated on every retry.

## Review without an answer key

Choose two variations and exchange them with a reviewer, or ask an agent to challenge only your assumptions. Require a counterexample, not a rewritten solution. Record the strongest objection, whether you accepted it, and the evidence that settled it. Keep disagreements about product policy separate from disagreements about code behavior.

## Retrieval schedule and score

Tomorrow, reproduce one transition or boundary table from memory. In seven days, write an edge test without reading the reference. In three weeks, transfer the idea to a different project and identify the assumption that changes.

Score 0–2 each for source tracing, lab A, lab B, application evidence, and explanation. A 2 requires your own counterexample and supporting observation; a 1 means a correct explanation without independent evidence; a 0 means missing or incorrect. Target 8/10, but leave application work pending if you did not run it. Scores describe this exercise, not a professional seniority level.

Record: date; commit/worktree context; original prediction; observation; revised rule; verification still pending; next repetition date. Human mastery is **not assessed** until you provide this evidence.
