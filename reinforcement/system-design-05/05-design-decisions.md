# Decision record and worked design journal

## ADR: the boundary chosen for this case

**Status:** proposed teaching decision, not an approved application migration.

**Context:** A candidate submits once, receives a stable application identity, and can reconcile a timeout. A recruiter searches permitted candidates. An asynchronous receipt is useful confirmation but is not the authority for whether the application exists.

**Required invariant:** A retry of one accepted application intent does not create a second application, and private candidate data is released only through authorized recruiter reads.

**Decision:** Accept the application independently of notification delivery, using a durable delivery intent for asynchronous receipt work.

**Alternative considered:** Commit the application, then attempt notification synchronously with a bounded timeout and a durable pending-notification record for recovery. This can deliver receipts promptly at low volume without a separate worker fleet, but adds request latency and still needs recovery for crashes and ambiguous sends.

**Pitfall to reject:** Send email synchronously before accepting the application, or treat the email queue as the only evidence of acceptance.

**Cost accepted:** The design needs retry state, delivery observability, duplicate-delivery handling, and a user-facing distinction between accepted and receipt pending.

**Revisit trigger:** Introduce a dedicated search index only when measured authorized queries or ranking needs outgrow the current database approach and reindex/deletion behavior is specified.

An alternative can become appropriate under a different workload or requirement. The purpose of the record is to make that change legible. A trigger should refer to measured contention, an operating requirement, a query/evaluation result, or a clear product constraint—not a preference for a more fashionable architecture.

## Worked journal: a fictional design-learning entry

The following paragraph is a teaching narrative, not a claim about the user's work or a new production incident.

I initially coupled a successful form submit to a successful email send because that seemed easier to explain. The failure timeline showed the coupling made a valid application disappear behind an unrelated delivery outage. I changed the user story to accepted application plus separately visible receipt progress. That made the data model slightly larger but the recovery story much clearer. I also stopped calling an empty recruiter result an error; authorization failure, query failure, and a genuine empty set need different outcomes.

My next step would be to turn the strongest claim into a falsifiable example. I would state the initial values, put the competing action or failure at a specific boundary, and identify what must remain unchanged. If the source already implements the desired mechanism, I would characterize that behavior and preserve its evidence rather than propose a replacement just to make the exercise look larger.

I would also separate three levels of confidence: the diagram appears coherent, the code contains a relevant mechanism, and an executed test demonstrates the claimed outcome. Each is useful, but they are not interchangeable. The capacity worksheet supplies another kind of evidence: arithmetic under explicit assumptions. It does not fill in a missing benchmark or prove a service meets a latency objective.

## Write your own decision journal

Record the first design you considered, the concrete counterexample that changed it, and the simpler boundary you can now explain. Include one downside of the chosen design. Then change a requirement—higher contention, stricter freshness, a second process, revoked access, or an unavailable dependency—and explain whether the decision still holds.

Keep the actual source observation next to any claim about existing behavior. Label proposed APIs and schemas as proposed. If you later discuss this in an interview, distinguish reading, modeling, implementation, and runtime verification, and identify the artifacts you personally produced.
