# 31. Incident triage and causal evidence ledgers

This workbench uses [CareersService](../../apps/api/src/careers.ts), [offer storage](../../packages/db/src/offers.ts), [CollaborationPanel](../../apps/web/src/CollaborationPanel.tsx), and [PipelineBoard](../../apps/web/src/PipelineBoard.tsx). The scenarios are synthetic investigations grounded in current mechanisms. They are not claims that these incidents occurred in the user's application.

## Incident one: an applicant edited the form but saw the old result

Start with client attempt identity, selected job, submitted payload, server composite key, and service-instance lifetime. The current component retains a submission key, while the service returns a stored promise for the same organization/job/key. A changed payload does not participate in that key.

The hypothesis is replay of the earlier attempt, not necessarily a stale browser cache. Distinguish them by recording the request key and payload shape, underlying applyOnce call count in a controlled fixture, and returned application identifier. A browser-only screenshot cannot establish whether the server executed another workflow.

The smallest recovery proposal depends on intent. For an unchanged retry after unknown outcome, retaining identity is useful. For a deliberate new application, an explicit new attempt is needed. Rotating every key immediately would hide the symptom but weaken retry semantics.

## Incident two: approval disappeared

An offer's current decisions changed after two requests. The pure functions return new values, but the repository save replaces the offer without a version condition. A lost-update hypothesis requires evidence that both requests read the same snapshot and saved conflicting results.

Use a controlled repository gate to capture both reads before either save. Compute approval and rejection by the expected approver, then release saves in a chosen order. The final stored value follows the last save under the selected repository behavior. A real incident would still need request and offer-round correlation before attributing every missing decision to this mechanism.

A proposed repair introduces version and round identity with an atomic save. The client should display a conflict and refresh rather than automatically reapply a decision to revised compensation. Preserve the original decision intent and avoid logging confidential offer details unnecessarily.

## Incident three: a failed comment looked successful

CollaborationPanel's mutation returns fetch without checking response.ok. A fulfilled HTTP error response can follow the mutation success path and trigger comment invalidation, while the form has already reset. The hypothesis concerns transport interpretation and draft lifecycle, not the comment repository itself.

A controlled fixture should return a non-success response, record whether onSuccess-style behavior occurs, and inspect draft preservation. Then compare a network rejection, which follows a different promise settlement. This pair isolates the error category that the implementation conflates.

A repair should reject HTTP failures in the transport layer, preserve submitted text, and associate late outcomes with the correct draft. It should not simply stop invalidating comments, because successful creation still needs a refresh.

## Incident four: a pipeline move vanished from the board

Several causes can produce an unchanged board: a server version conflict, a missing destination, a successful move followed by failed refetch, a job-selection change, or an application whose stage is absent from loaded configuration. The component's limited mutation feedback makes these causes hard to distinguish visually.

Build a ledger with command identity, application ID, destination ID, starting version, server outcome, invalidated keys, fetched application state, and grouping result. Each observation belongs to a different layer. A successful PATCH response does not prove the browser rendered the new state, and an unchanged column does not prove the server rejected the command.

The smallest next experiment should target the missing boundary. If server state is known changed, test refetch and grouping. If the response is unknown, reconcile the application before retrying. If the destination identity is wrong, inspect pipeline configuration rather than adding polling.

## An evidence ledger has explicit confidence

For every hypothesis, record source support, executed reproduction, live observation if any, missing facts, and the next discriminating experiment. Avoid a single confidence percentage with no basis. A precise statement such as copied pure functions reproduce the status-spread mechanism is more useful than highly confident job updates are broken.

Separate event time from observation time. A report may be generated after the underlying state changed, and a late client response may describe an earlier snapshot. Correlation identifiers, versions, and round identities help reconstruct causality better than timestamps alone.

Do not include bearer tokens, resumes, scorecard feedback, or salary details in routine diagnostic examples. Synthetic identifiers and sanitized categories are sufficient to demonstrate the mechanism. Real operational logging would need a reviewed data-handling policy beyond this course.

## Metrics should measure distinct operations

Proposed application metrics can count attempt claims, replays, payload conflicts, accepted applications, partial failures, and outbound intents. Offer metrics can count accepted decisions, stale-round conflicts, and completion transitions. UI metrics can distinguish known rejection, unknown outcome, and refresh failure.

Each metric needs an exact increment point and a denominator. A count of failed applications is ambiguous if it includes invalid email requests, closed jobs, repository exceptions, and unreadable client responses. Those categories have different recovery actions and should not be merged without a clear purpose.

A performance metric should also state whether it measures repository calls, database statements, network round trips, or elapsed time. The course's source count model for candidate visibility does not become a measured production query count merely because it is written in a report.

## Write conclusions that support small changes

A useful conclusion names the concrete trigger, current result, intended result, evidence, and next validation. For example: a fulfilled HTTP error is treated as mutation success because the function returns Response without checking status; the proposed helper rejects it and preserves the draft; a controlled component test verifies both error categories.

An unresolved investigation can conclude that current instrumentation cannot distinguish accepted work from unknown outcome. The next change may be correlation and a status endpoint rather than a speculative retry loop. Honest uncertainty is actionable when paired with the smallest experiment that reduces it.

Avoid turning every finding into a full rewrite. The best incident response often fixes one boundary, adds a regression fixture, and records adjacent risks for separate review. This keeps implementation reviewable and preserves existing behavior outside the intended change.

## Independent exercises

Exercise PC31-A: create an evidence ledger for the old-application-result incident and distinguish server replay from stale query data. State the correct recovery for retry versus new intent.

Exercise PC31-B: design controlled interleavings for conflicting offer decisions and a move followed by failed refresh. Identify which observations establish persistence and which establish presentation.

Exercise PC31-C: define six sanitized metrics with exact increment points and write a concise conclusion for an unresolved unknown-outcome case. Avoid replacing missing evidence with a plausible narrative.
