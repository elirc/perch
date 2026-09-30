# Isolated lab: A latest-request-wins search reducer

This is a small executable model, deliberately separate from the application. It uses Node's built-in test runner and has no package install, service, database, network call, or paid API dependency. It is JavaScript so you can focus on behavior first; the transfer task connects it back to this repository's JS/TS code.

## Contract

Implement `initialSearch()` and `reduceSearch(state, event)`.

- Initial state is `{requestId: 0, query: '', status: 'idle', items: [], error: null}`.
- A `start` event has a positive integer `requestId` and string `query`. IDs increase for this reducer's lifetime. A start whose ID is not newer is ignored; a newer start clears items/error and sets status `loading`.
- `success` and `failure` events apply only when their ID equals the current ID AND the current state is `loading`. A terminal event is accepted once. Ignore late, duplicate, and unknown events by returning the same state object.
- Success stores a shallow copy of the event's items and sets `success`, including for `[]`. Failure clears items and stores its string error with status `error`.
- Never mutate an input state or event. Events are already structurally validated in this teaching model.

## Work sequence

1. Read `lab/contract-check.mjs`. Predict the output of two cases on paper before editing anything.
2. Run the command below. The checked-in starter throws `Not implemented`; this first failure is intentional.
3. Implement only `lab/exercise.mjs`. Keep the tests unchanged until the supplied contract passes.
4. Add one test from your own boundary case. Explain which plausible wrong implementation it rejects.
5. Change one line of your implementation to a plausible mistake and show a test turns red. Undo only that experimental change.
6. Write down the distinction between this pure model and the real app boundary. Continue to [transfer](03-transfer.md).

From this pack's directory:

```powershell
node --test lab/contract-check.mjs
```

Or from the repository root, use `reinforcement/lab/contract-check.mjs` in that command.
Node 22.16.0 was available during authoring; no dependencies are needed for these `.mjs` files.

## Debugging prompts

- Log event order, not just start time: completion order is the issue.
- If a duplicate success changes rows after the request is complete, which state transition was missing?
- If an older failure erases current results, compare both ID and status.
- If editing a response array changes stored rows, where should the array boundary be copied?

## Completion evidence

Record the input, expected result, actual result, and the first place they diverge. A passing test with an assertion deleted does not count. Leave the app's source untouched while solving this lab.

After your attempt, compare [the reasoning guide](_answers/GUIDE.md). The separate reference implementation is checked with:

```powershell
node lab/contract-check.mjs --reference
```

That command exercises the answer, not your solution. It is for comparison after the attempt and for validating the teaching material.
