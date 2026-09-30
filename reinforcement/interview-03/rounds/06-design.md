# Perch: Junior system-design and data-model interview

Work one case at a time in approximately 40 minutes. These are six distinct scenarios viewed through this interview round. Select a case you have not recently rehearsed. The [source map](../README.md), [scorecard](../SCORECARD.md), and [project defense](../PROJECT-DEFENSE.md) support your attempt. Afterward use the [separate interviewer notes](../_interviewer/rounds/06-design.md).

## How to run this round

Design the smallest vertical slice that supports this case. Begin with one user journey and two explicit non-goals. Identify the authoritative record, the command that changes it, and the read representation the user sees. Use the current repository architecture as a starting constraint rather than introducing a new service for every noun.

Draw a component diagram with trust and persistence boundaries. Define an API example, a minimal data model, and the consistency rule that matters for the fixture. Walk a successful request, a rejected request, and a failure after part of the work has begun. Separate logical operation identity from delivery or request identity.

The interviewer will increase request volume or introduce another process. Explain which existing assumption fails first. Estimate a bottleneck with declared hypothetical inputs; do not invent measured production traffic or latency. Add caching, batching, indexing, or a queue only when it addresses that stated bottleneck without weakening the invariant.

Deliver a diagram, three example outcomes, one failure-recovery path, and an observability plan. Explain what data you would inspect to distinguish availability from correct domain progress. State the integration evidence still needed before calling the design implemented.

## 02.6.1 — Old search results arrive last

**Scenario.** A recruiter searches for react and then types typescript. The second request finishes first, but the earlier response is still in flight.

**Starting fixture.** Request1 q=react; request2 q=typescript; completion order2,1.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.6.2 — A refresh collides with an edited draft

**Scenario.** An incoming application refresh contains an older note while the candidate has unsaved local edits. Decide field ownership before choosing an effect dependency.

**Starting fixture.** Base note=A; local note=B; incoming note=C; all differ.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.6.3 — Submission is repeated after a timeout

**Scenario.** The candidate sends a form and sees a timeout. The server may have saved it. Clicking again creates uncertainty, not proof that the first attempt failed.

**Starting fixture.** Operation K submitted; response lost; same logical form retried.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.6.4 — An empty result is mistaken for loading

**Scenario.** The server successfully returns no matching candidates. A view renders a spinner because it checks only whether the array has entries.

**Starting fixture.** State success; items=[]; no error; query=rare-skill.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.6.5 — A skill score counts duplicates

**Scenario.** A search-ranking exercise should reward distinct required skills. A candidate record repeats React with different case and whitespace.

**Starting fixture.** Required [React,TS]; candidate [react, React ,react]; second candidate [react,ts].

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.


---

## 02.6.6 — A hidden profile field leaks

**Scenario.** A result object includes a private note that the search UI does not render. Someone assumes this omission is equivalent to protecting the field.

**Starting fixture.** API payload contains public name plus private recruiter note.

Your user is a candidate or recruiter; the affected surface is the candidate search and application form. Keep recruiter access and application ownership visible in the model. The user-facing operation is to submit an application or read candidate results.

### Project-specific follow-through

Start at the [project source map](../README.md), then trace the form/API adapter and authorized server operation. Locate one current symbol that supports your explanation and one assumption the fixture adds. If the application already handles the scenario, characterize that behavior instead of inventing a fix. Record the repository state you inspected so later changes do not silently invalidate your answer.

Before opening the interviewer notes, write a result for the supplied fixture and one counterexample of your own. Ask the interviewer to vary exactly one fact, then explain what changes and what stays invariant. Finish with one sentence naming the evidence that would be needed to move from this practice answer to an application claim.

**Evidence to keep:** your first prediction, the artifact requested in this round, the strongest follow-up question, your revised explanation, and any check that remains unrun. Repeating the same answer faster is not the goal; surviving a changed input is.
