# Interview, collaboration, and source-lab solutions

These answers cover chapters eleven through thirteen. Score each exercise out of ten: four for current-source reasoning, three for a concrete fixture or trace, and three for evidence boundaries and proposed-contract clarity. The nine exercises total ninety points. Do not award static-typecheck or HTTP evidence credit for the Node type-stripping runner.

## PC11-A: scheduling boundaries

A repeated panel identifier is deduplicated while the original input array remains unchanged. An empty unique panel rejects. Duration fourteen rejects and fifteen can pass when other selected conditions are valid. The pure function does not parse the scheduling string or verify application, stage, and organization relationships.

A proposed relationship matrix should include an application in Cedar with a stage from its job, the same application with a stage from another job, and an application from Birch under Cedar scope. Add a valid stage that is not the application's current stage to force a decision about whether scheduling requires current position or merely pipeline membership.

The fixture must be structurally valid enough to reach relationship validation if that extension is implemented. A malformed timestamp rejected by the route schema cannot prove the proposed job association rule works.

## PC11-B: layered scorecard rules

The route first requires the selected scoring capability and passes principal.userId to the service. The service looks up the interview in the organization and requires that user in panelMemberIds. The shared function requires nonblank trimmed feedback. The repository rejects a repeated interview-and-interviewer pair.

An unassigned user should not reach scorecard creation through the service. An assigned user with whitespace feedback reaches the domain rejection. An assigned user submitting a second valid scorecard reaches pair uniqueness. Keeping these fixtures separate identifies the intended first failure.

The domain runner executes feedback and repository rules but not the service assignment check or route capability. Its passing duplicate test therefore does not prove an unassigned interviewer cannot submit through every possible entry point.

## PC11-C: revision proposal

A revision design can retain the original scorecard and append immutable revisions with version, author, reason, and time. A current pointer or latest-version query identifies the accepted revision. A stale expected version rejects without changing the current revision or audit history.

Keep primary scorecard identity distinct from the interview-and-interviewer uniqueness rule. A generated identifier collision for another pair is not the same business outcome as a second submission by one panelist. The proposed adapter should preserve both constraints and translate failures deliberately.

The current repository has no revision method. Removing duplicate prevention alone would allow multiple submissions without defining which is authoritative. A complete proposal also states who may revise, whether panel assignment is rechecked, and how downstream offer decisions consume the revised evidence.

## PC12-A: mention recognition

Standalone handles at the start or after whitespace can match the selected pattern. Email-like text without that boundary and an at-sign immediately after an opening parenthesis do not match the foundation examples. Case is normalized for comparison, unknown handles resolve to nothing, and aliases mapping to one user are deduplicated by user identity.

The resulting order follows filtered directory order rather than the order of handles in the text. If order matters, a proposed parser must state the intended rule and test it. Otherwise a set comparison may better express recipient membership.

The supplied directory is an input, not a verified identity source. Correct regex behavior does not prove the mapping belongs to the authorized organization. That trust question belongs to the caller or a proposed server-side resolver.

## PC12-B: comment and notification trace

The route supplies authorId from the principal and passes the parsed directory into createComment. The function trims the body, omits the directory from the stored shape, and records resolved mentionedUserIds. Notification construction excludes the author but leaves the comment's mention metadata intact and inherits comment time.

A stronger recipient contract can resolve handles against a server-owned organization directory and reject or ignore unavailable mappings according to an explicit policy. A retry-safe comment command also needs a client command identity or another replay mechanism; equal text alone cannot reliably distinguish a duplicate retry from a deliberate repeated message.

The current in-memory method appends comment and notifications together in one synchronous body, but a durable adapter needs its own transaction or outbox contract. Do not infer durability from the method accepting both values as parameters.

## PC12-C: mark-read state

Only notifications matching organization, recipient, requested identifier, and absent readAt change. Another organization's row and another recipient's row remain unchanged. Repeating an ID in the request does not cause one stored row to be visited twice, and an already-read row keeps its first timestamp.

The returned count measures newly changed stored rows. A request containing three identifiers can return one if only one eligible unread row matches. A repeated successful mark can return zero without indicating an error, because the desired read state already holds.

The repository lab establishes these scoped state effects. A route test must still verify that organization and recipient come from the authorized context rather than an untrusted payload. A direct repository call cannot prove that request binding.

## PC13-A: assertion map and omissions

The twenty-five assertions cover panel normalization and input preservation, duration and empty-panel rejection, feedback trimming and required content, supplied time, interview lookup scope, application listing, duplicate scorecard pair rejection, another interviewer pair, mention boundaries and deduplication, comment projection, self-notification suppression, inherited time, and scoped monotonic read state.

The runner does not execute InterviewService's assignment guard, route schemas and capability checks, a real database adapter, or browser behavior. It also does not typecheck the project. These omissions are not hidden weaknesses when the scope is stated; they identify the next evidence boundaries.

The original source files are copied without implementation rewrites, and their hashes are compared after execution. Changing an extension to mts enables module loading but does not make the runner a full workspace build.

## PC13-B: semantic mutations

Removing Set-based panel deduplication should fail the expected unique panel assertion while remaining valid runtime code. Changing the duration guard to reject fifteen should fail a boundary case that expects the baseline interview to construct. Removing pair uniqueness should fail the expected duplicate rejection. Overwriting readAt on every mark should fail the repeated-count or retained-time assertion.

Choose two mutations and state the intended failure before execution. An import failure, unsupported syntax error, or missing runtime is an infrastructure failure and does not demonstrate that the business oracle detected a changed rule.

A mutation to service assignment cannot be evaluated by this runner because the service is outside its scope. Add a service-bound test first rather than claiming coverage of a file that was never loaded.

## PC13-C: successor evidence

A source-bound InterviewService test should use the real service and shared constructors with a controlled repository. Provide an interview in the requested organization, vary panel membership, and record whether createScorecard runs. Use deterministic identifiers and time so the accepted scorecard is independently predictable.

A separate route test should authenticate a synthetic principal, exercise capability denial and assigned-user success, and inspect status and response shape. A static typecheck should run through the project's configured compiler and dependencies when that validation is undertaken. These three activities answer different questions.

The current lab provides runtime evidence for selected domain and repository files. It is complete at that scope. The successor plan is an optional extension toward service and HTTP assurance, not a claim that those checks already passed.
