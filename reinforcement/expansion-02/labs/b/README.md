# Lab B: A bounded read-retry decision

Practice separating retry eligibility from transport execution and mutation recovery.

## Exact teaching contract

Export `readRetry({method,status,attempt,retryAfterMs=0})`. Inputs are validated: uppercase method, numeric status (0 means transport failure), nonnegative integer attempt, finite nonnegative retryAfterMs. Only GET/HEAD with status 0,429,502,503,504 and attempt less than 2 may retry. Return `{retry:false,delayMs:0}` otherwise. Eligible delay is `min(30000,max(250*2**attempt,retryAfterMs))`; return `{retry:true,delayMs}`. The function performs no request, sleep, header parsing, jitter, or mutation-idempotency check.

## Work the examples before the implementation

Predict GET/503 at attempts 0,1,2; POST/503 at attempt 0; GET/429 with a 2000 ms server hint. Then explain which response headers a real adapter would need to parse.

Read `check.mjs`, write expected results for two cases, and then run it. The starter deliberately throws `Not implemented`. Implement `exercise.mjs` yourself and keep the supplied assertions unchanged. Add one test for an edge that is not already asserted, then demonstrate a plausible wrong implementation fails it.

From this lab directory:

```powershell
node --test check.mjs
```

The file is explicitly named `check.mjs` rather than a test/spec filename so conventional app test discovery does not collect an unfinished teaching exercise. There is no npm install, database, network, paid model, or payment call. These are small JavaScript models; types and application integration are separate practice tasks.

## Connect the model to the application

Trace listPublicJobs and submitApplication separately. Apply a policy only where its assumptions hold. Add an integration test for server-provided retry guidance before claiming the synthetic millisecond parameter implements Retry-After.

Record what is simplified: input validation already assumed, event ordering promised by the caller, a missing persistence layer, or an injected clock. A passing model is useful only when you can name the guarantee the real app still needs.

After your own attempt, read [the reasoning guide](../../_answers/GUIDE.md). The separate reference is checked with:

```powershell
node check.mjs --reference
```

This second command verifies the author's answer, not your solution. If your solution differs but meets every stated contract, compare invariants and failure cases instead of matching lines. Save the failing output, corrected output, your extra assertion, and a short explanation of why the correction is sufficient for this model.
