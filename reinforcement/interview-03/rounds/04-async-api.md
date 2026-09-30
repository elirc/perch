# Perch: Asynchronous JavaScript and API boundaries

Work one case at a time in approximately 30 minutes. These are six distinct scenarios viewed through this interview round. Select a case you have not recently rehearsed. The [source map](../README.md), [scorecard](../SCORECARD.md), and [project defense](../PROJECT-DEFENSE.md) support your attempt. Afterward use the [separate interviewer notes](../_interviewer/rounds/04-async-api.md).

## How to run this round

Turn the case into a timeline with at least two callers or two overlapping operations. Label request launch, server observation, authoritative effect, response delivery, and client application separately. Then change completion order. Distinguish a rejected request from an operation whose final result is unknown because its response was lost.

Specify operation identity and scope. State whether repeating the operation is a new user intent or a retry of the same logical intent. If several callers share work, show how success, rejection, cancellation, and cleanup reach every waiter. If you use cancellation, explain what it can stop locally and which server effects may already have happened.

The interviewer will inject a synchronous throw before a promise exists, a later rejection, and a response after the user changes scope. Choose the relevant cases and explain why another case belongs outside your helper. Use controlled promises or an injected clock in the test plan rather than waiting for arbitrary durations.

Deliver a sequence diagram or numbered timeline, an API outcome table, and one deterministic race reproduction. State where process-local guarantees end and where durable or cross-process coordination begins.

## 02.4.1 — Old search results arrive last

**Scenario.** A recruiter searches for react and then types typescript. The second request finishes first, but the earlier response is still in flight.

**Starting fixture.** Request1 q=react; request2 q=typescript; completion order2,1.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.4.2 — A refresh collides with an edited draft

**Scenario.** An incoming application refresh contains an older note while the candidate has unsaved local edits. Decide field ownership before choosing an effect dependency.

**Starting fixture.** Base note=A; local note=B; incoming note=C; all differ.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.4.3 — Submission is repeated after a timeout

**Scenario.** The candidate sends a form and sees a timeout. The server may have saved it. Clicking again creates uncertainty, not proof that the first attempt failed.

**Starting fixture.** Operation K submitted; response lost; same logical form retried.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.4.4 — An empty result is mistaken for loading

**Scenario.** The server successfully returns no matching candidates. A view renders a spinner because it checks only whether the array has entries.

**Starting fixture.** State success; items=[]; no error; query=rare-skill.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.4.5 — A skill score counts duplicates

**Scenario.** A search-ranking exercise should reward distinct required skills. A candidate record repeats React with different case and whitespace.

**Starting fixture.** Required [React,TS]; candidate [react, React ,react]; second candidate [react,ts].

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.4.6 — A hidden profile field leaks

**Scenario.** A result object includes a private note that the search UI does not render. Someone assumes this omission is equivalent to protecting the field.

**Starting fixture.** API payload contains public name plus private recruiter note.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.
