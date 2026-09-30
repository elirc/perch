# Interviewer notes: Perch / JavaScript reasoning and live coding

Keep this file closed during a first attempt. Accept behaviorally correct alternatives that satisfy the declared contract. Source-grounded explanations and honest limitations matter more than matching these words. Return to the [candidate round](../../rounds/01-javascript.md) to run a new attempt.

## How to evaluate this round

A strong solution separates representation from policy. The candidate names the identity used by the algorithm, constructs a new result when required, and states whether order is meaningful. They work through the supplied fixture before introducing an abstraction. Accept another implementation when it satisfies the same contract; matching a reference's variable names earns no credit.

Ask the candidate to point at the line that enforces the case invariant. If they cannot, give a counterexample rather than the answer. A nested object spread, an array sort, or a callback closing over an older value can each be correct or incorrect depending on ownership. The explanation should identify the actual alias or timeline, not recite a blanket rule about immutability or closures.

For testing, require an ordinary input, a boundary input, and a case that rejects the tempting shortcut below. An assertion that only checks array length is insufficient when identity or order is the issue. Frozen fixtures can catch some mutations; they do not prove database isolation or protect mutable state in another process.

Score correctness, clarity, and test discrimination separately. Junior-level success means a correct small solution with honest limitations, not inventing a general library. If time expires, a precise unfinished branch and useful test are stronger evidence than an unsupported claim that the solution is complete. Follow up by asking which input dimension changes the runtime and what new contract would justify a more complex data structure.

## 02.1.1 — Old search results arrive last

### Expected project reasoning

**Invariant:** Displayed results must belong to the currently selected search identity.

Associate results with their request/query identity and ignore an obsolete completion. Aborting can reduce wasted work but is not sufficient proof that an earlier response cannot be applied.

**Plausible wrong approach:** Let every completed request replace the same results array.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.


---

## 02.1.2 — A refresh collides with an edited draft

### Expected project reasoning

**Invariant:** A refresh must not silently erase a user-owned draft.

Under three-way reconciliation, keep the local value and expose a conflict when both sides changed differently. Compare untouched fields independently instead of freezing the entire form forever.

**Plausible wrong approach:** Copy incoming props into form state on every successful fetch.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.


---

## 02.1.3 — Submission is repeated after a timeout

### Expected project reasoning

**Invariant:** A repeated logical submission needs an explicit durable identity and outcome policy.

Retain the logical operation identity while reconciling the uncertain result. Verify the real server contract before promising deduplication. A newly generated key on every retry cannot identify the same operation.

**Plausible wrong approach:** Retry every POST automatically because retrying a read seemed harmless.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.


---

## 02.1.4 — An empty result is mistaken for loading

### Expected project reasoning

**Invariant:** Empty success and pending work must be distinguishable states.

Render a completed empty result with a useful query action. Use an explicit status union so an empty array does not double as a progress signal. A previous result can be retained only under a stated stale-data policy.

**Plausible wrong approach:** Use items.length===0 as the complete loading-state condition.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.


---

## 02.1.5 — A skill score counts duplicates

### Expected project reasoning

**Invariant:** Duplicate representations of one skill must not inflate the matching score.

Normalize the exercise tokens, deduplicate them, then score the intersection. Preserve deterministic ties. Describe normalization as a teaching policy, not a claim that real hiring quality is captured by this score.

**Plausible wrong approach:** Count every matching token and present that count as candidate quality.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.


---

## 02.1.6 — A hidden profile field leaks

### Expected project reasoning

**Invariant:** Unauthorized data must be excluded or denied at the server boundary.

Inspect the authorized response shape and test the raw response. A hidden DOM element or unused frontend property does not prevent access to a field already delivered to the browser.

**Plausible wrong approach:** Prove privacy by asserting the note is absent from visible text.

Use the exact starting fixture from [the candidate round](../../rounds/01-javascript.md). Require the candidate to predict its outcome before discussing an abstract pattern. If they propose a different product policy, ask them to state it explicitly and show how the acceptance examples change; do not confuse a policy disagreement with a JavaScript error.

### Follow-up and calibration

Ask which responsibility belongs to the form/API adapter and authorized server operation and which belongs to the candidate search and application form. Then remove one assumption the candidate relied on: validated input, stable identity, one caller, one process, or unchanged scope. Require an updated example, not a new collection of buzzwords.

Award 0 for an unsupported or incorrect answer, 1 for a correct explanation without a discriminating example, and 2 for a correct mechanism plus a counterexample and an appropriately scoped observation. Record separate scores for mechanism, contract, verification, and communication. Do not score an unrun browser or database check as observed evidence. The notes provide a reasoning direction, not a memorization script or a substitute for inspecting the repository.
