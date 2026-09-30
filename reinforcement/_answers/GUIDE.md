# Sealed reasoning: Perch

Read after writing your own attempt. This guide answers only the new reinforcement exercises; it does not disclose the existing incident solutions.

## Request ownership

For start 1, start 2, success 2, success 1, the displayed data belongs to 2. A late failure from 1 is equally irrelevant. Checking only an ID is insufficient for a duplicate terminal event: status must still be loading. Ignored events return the same object so consumers can recognize no state change.

The lab copies the items array at the success boundary. That does not deeply clone each candidate and is not intended to. The synthetic contract only asks for protection against external array pushes or replacements.

## Connection to Perch

The actual component uses React Query with text and cursor in its key. That library already manages separate query identities; prove behavior with controlled response ordering instead of installing this reducer. The cursor resets when text changes because it describes a position within a specific result set.

The read request uses a token and a demo organization path. Whether cache context can cross a user switch depends on application lifetime and auth transitions. Source inspection identifies the question; a component or integration test establishes behavior.

## Review reasoning

A delay does not force network completion order. A timer-based test that happens to pass on one laptop can miss the race. Controlled promises specify it directly. Similarly, retrying a failed read is a different decision from retrying a possibly committed application submission.

## Reference limits

`reference.mjs` implements the simplified contract in this pack. It is not a production patch or a recommendation to replace existing library behavior. The app transfer requires its own tests, source review, and runtime evidence.
