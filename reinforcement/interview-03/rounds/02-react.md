# Perch: React component and interaction interview

Work one case at a time in approximately 35 minutes. These are six distinct scenarios viewed through this interview round. Select a case you have not recently rehearsed. The [source map](../README.md), [scorecard](../SCORECARD.md), and [project defense](../PROJECT-DEFENSE.md) support your attempt. Afterward use the [separate interviewer notes](../_interviewer/rounds/02-react.md).

## How to run this round

Sketch a small React view for this case using the project's existing component style. Start with state ownership: which values are server observations, local drafts, selection, request status, or derived display values? Draw the parent/child boundary and identify the user event that starts the operation. Do not import server-only domain code into the browser to reuse a convenient function.

Write a state table before JSX. Include initial, pending, success with data, empty success, failure, and stale/conflict behavior where relevant. Explain which states cannot occur together and how the component prevents an impossible combination. Keep changes tied to an explicit user event separate from synchronization with an external subscription or resource.

The interviewer will change the selected entity or unmount the view while work is pending. Show what happens to an old response and to any event listener or subscription. Explain the identity of list keys and controlled form values. Add a keyboard-only route through the primary action and describe where an error message should be discoverable.

Deliver a component outline, a transition table, and a user-level test plan. If you did not run a browser, label the focus, timing, and accessibility observations as proposed rather than verified.

## 02.2.1 — Old search results arrive last

**Scenario.** A recruiter searches for react and then types typescript. The second request finishes first, but the earlier response is still in flight.

**Starting fixture.** Request1 q=react; request2 q=typescript; completion order2,1.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.2.2 — A refresh collides with an edited draft

**Scenario.** An incoming application refresh contains an older note while the candidate has unsaved local edits. Decide field ownership before choosing an effect dependency.

**Starting fixture.** Base note=A; local note=B; incoming note=C; all differ.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.2.3 — Submission is repeated after a timeout

**Scenario.** The candidate sends a form and sees a timeout. The server may have saved it. Clicking again creates uncertainty, not proof that the first attempt failed.

**Starting fixture.** Operation K submitted; response lost; same logical form retried.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.2.4 — An empty result is mistaken for loading

**Scenario.** The server successfully returns no matching candidates. A view renders a spinner because it checks only whether the array has entries.

**Starting fixture.** State success; items=[]; no error; query=rare-skill.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.2.5 — A skill score counts duplicates

**Scenario.** A search-ranking exercise should reward distinct required skills. A candidate record repeats React with different case and whitespace.

**Starting fixture.** Required [React,TS]; candidate [react, React ,react]; second candidate [react,ts].

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.2.6 — A hidden profile field leaks

**Scenario.** A result object includes a private note that the search UI does not render. Someone assumes this omission is equivalent to protecting the field.

**Starting fixture.** API payload contains public name plus private recruiter note.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.
