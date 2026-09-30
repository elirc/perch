# Perch: JavaScript reasoning and live coding

Work one case at a time in approximately 30 minutes. These are six distinct scenarios viewed through this interview round. Select a case you have not recently rehearsed. The [source map](../README.md), [scorecard](../SCORECARD.md), and [project defense](../PROJECT-DEFENSE.md) support your attempt. Afterward use the [separate interviewer notes](../_interviewer/rounds/01-javascript.md).

## How to run this round

You are pairing on a small helper around this case. First restate the input/output contract, including whether inputs are already validated. Turn the fixture into a literal JavaScript value. Write the smallest function signature that represents one decision; keep I/O outside it. Explain the baseline approach before optimizing.

Use the first five minutes to clarify identity, ordering, mutation, and the result for an empty input. Spend fifteen minutes implementing or writing executable pseudocode, then reserve ten minutes for examples and follow-up questions. Speak when you make a decision or encounter uncertainty; narrating every keystroke obscures the reasoning.

The interviewer will change one assumption: duplicate identity, a missing field, a reordered input, or a shared nested reference. Predict the result before editing your code. Explain whether the change violates a precondition or reveals an unhandled valid case. Compare a linear scan with an indexed approach and count the index's space cost. Do not claim constant-time end-to-end behavior merely because one Map lookup is efficient.

Submit your function, two worked traces, three assertions, and a complexity explanation. If the domain needs persistence, identify the boundary your pure function leaves unproved.

## 02.1.1 — Old search results arrive last

**Scenario.** A recruiter searches for react and then types typescript. The second request finishes first, but the earlier response is still in flight.

**Starting fixture.** Request1 q=react; request2 q=typescript; completion order2,1.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.1.2 — A refresh collides with an edited draft

**Scenario.** An incoming application refresh contains an older note while the candidate has unsaved local edits. Decide field ownership before choosing an effect dependency.

**Starting fixture.** Base note=A; local note=B; incoming note=C; all differ.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.1.3 — Submission is repeated after a timeout

**Scenario.** The candidate sends a form and sees a timeout. The server may have saved it. Clicking again creates uncertainty, not proof that the first attempt failed.

**Starting fixture.** Operation K submitted; response lost; same logical form retried.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.1.4 — An empty result is mistaken for loading

**Scenario.** The server successfully returns no matching candidates. A view renders a spinner because it checks only whether the array has entries.

**Starting fixture.** State success; items=[]; no error; query=rare-skill.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.1.5 — A skill score counts duplicates

**Scenario.** A search-ranking exercise should reward distinct required skills. A candidate record repeats React with different case and whitespace.

**Starting fixture.** Required [React,TS]; candidate [react, React ,react]; second candidate [react,ts].

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.1.6 — A hidden profile field leaks

**Scenario.** A result object includes a private note that the search UI does not render. Someone assumes this omission is equivalent to protecting the field.

**Starting fixture.** API payload contains public name plus private recruiter note.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.
