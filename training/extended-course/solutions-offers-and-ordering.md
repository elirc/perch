# Review guide: offers, ordering, and job revision

Attempt chapters fourteen through seventeen before reading these answers. Each answer names the boundary that supports its conclusion. Proposed persistence and UI changes are not installed features.

## PC14-A: approval rounds

With approvers Ada then Bo, a submitted draft is pending with no decisions. Ada approving produces one decision and leaves the offer pending. Bo rejecting appends a second decision and produces rejected status. Resubmission accepts the rejected offer but resets decisions to an empty array. A fresh round then expects Ada again. The selected map repository retains the latest offer value, so replacing the rejected snapshot with the resubmitted snapshot does not retain a separately addressable prior-round decision log.

A proposed audit design needs more than a status field. Give each round an identity and preserve decisions under that identity. Record the compensation and ordered approver snapshot that the round concerns. Otherwise an approval from an earlier salary can be mistaken for approval of a later salary. Immutable objects do not alone solve this: old objects can exist briefly in memory while no repository exposes them after replacement.

Distinguish a new round from a retry of the same decision. An evaluator should ask which record a reopened screen would load after resubmission. If the answer relies on an unimplemented event store, label that dependency. The trace should include the contents of decisions at every step, not merely the sequence of status labels. A correct final status can conceal a missing historical decision.

## PC14-B: repeated approvers and delivery

The draft constructor checks that the list is nonempty, not that identities are unique. With Ada twice, the ordered decision rule can require Ada twice. That characterizes the current list algorithm but leaves the business meaning unclear. One proposed rule rejects duplicate identities before persistence. Another permits distinct approval roles held by one person; that design should identify the role or slot rather than repeat an indistinguishable user identifier.

Silently deduplicating changes the approval requirement. Prefer explicit rejection or a visible normalization step agreed with the user. Preserve order because the current decision algorithm is sequential. Alphabetical sorting changes who may decide first.

Sent is a local status reached from approved. It is not evidence that an email provider accepted a message, that a candidate received it, or that an authenticated candidate accepted the offer. Name separate delivery intent, provider outcome, and candidate decision evidence. In the selected routes, management capability controls transitions; do not describe that as an implemented candidate-signature ceremony. A strong review packet contains one counterexample where status is Sent but delivery is still unknown.

## PC14-C: competing decisions

Read one pending snapshot with decisions empty. Construct approval and rejection commands by the same expected first approver from that snapshot. Each pure call can be valid against its own input. Blind repository replacement can retain whichever save happens last, losing the other accepted result. The final status alone does not establish which command was accepted first.

A proposed save compares both offer version and round identity atomically. If expected version is seven and round is R2, exactly one competing command advances to eight. The loser receives conflict without adding a second accepted decision. A delayed R1 command remains invalid even if its numerical decision position matches the new round.

The client should display that the offer changed and require review of current compensation and history. Automatically retrying approval against a new version can approve different terms. Retrying the original command identity for outcome lookup instead asks what happened to the original intent. Assert stored decisions and audit effects as well as response status. A conflict response accompanied by a second audit entry is not a correct rejection.

## PC15-A: coordinates

An empty neighborhood produces 1000. Prepending before 1000 produces zero; appending after 1000 produces 2000. Between 1000 and 2000, the midpoint is 1500. These are ordering coordinates, not one-based display labels. Generate display labels after sorting without rewriting coordinates merely because the first stage should look like item one.

Moving a stage before itself removes the stage from the remaining list and then cannot find the requested target. The current helper throws. A proposed UI may disable the request or a service may define it as a no-op, but that is a changed contract. Check returned order and original input positions when testing the immutable helper.

Use a fixture whose array order, identifier order, and numeric order differ. Otherwise a faulty implementation can pass because all three accidentally agree. Stage identity remains stable when its position changes; application references should not be rewritten merely to move a column. The independent exercise should explain how a card remains associated with its stage across a reorder.

## PC15-B: exhausted spacing

For left one and right one plus Number.EPSILON, the computed midpoint can round to one. Algebra over real numbers guarantees an interior midpoint; finite floating-point representation does not. The executed characterization shows why checking only left less than right is insufficient.

A proposed helper can signal needs-rebalance when the candidate coordinate is not strictly between its neighbors. A configuration service reads the relevant complete ordering, assigns spaced positions, and saves the reorder with an expected pipeline version. Rebalancing outside that comparison risks overwriting another user's newer configuration.

The existing property test's ordinary gap range supports conclusions only within that generated domain. It does not establish behavior for every adjacent representable pair. Add an explicit adversarial example rather than increase random samples and hope. For stale configuration, let another reorder commit after the rebalance read; the stale proposal must not replace it. Assert every sibling position after rejection, since a half-applied rebalance can leave the moved stage apparently correct while damaging the rest of the pipeline.

## PC15-C: order has semantics

The application service takes the first stage from the repository's sorted stages. Reordering can therefore change where future public applications begin. The funnel uses stage ranks, so a reorder can change reached counts without moving any application. Calling reorder purely visual misses both dependencies.

One proposed invariant reserves an entry-stage identity independently of display order. Another forbids terminal stages from becoming the first stage. These are different policies requiring explicit agreement. Test the chosen rule under reorder, stage deletion, and an empty configuration. Existing applications with unknown stage references need a separate migration policy; silently assigning them to the first stage conceals lost relationships.

An atomic configuration command validates the full proposed stage set and expected version before replacement. A rejected command leaves all positions, configuration version, and accepted-change audit untouched. Attempt telemetry may record rejection separately. The distinction matters because a pipeline version should describe accepted configuration, not merely the number of times users tried to rearrange it.

## PC16-A: characterization and repair

Approval order, rejection of acceptance before Sent, valid Sent-to-Accepted transition, input preservation, ordinary coordinates, and known search continuation are intended-contract examples. Adjacent midpoint equality, NaN surviving normalization, closed-job status spread, and bare-carriage-return splitting characterize current edges. Those tests pass because they accurately expose behavior a proposed repair would change.

After explicit job-field projection, the illegal Closed-to-Draft composition should reject without changing descriptive fields. After CSV escaping includes carriage return, the round trip should retain one record with its original cell. After finite-integer query validation, boundary tests should reject or deliberately default invalid pagination rather than feed NaN into the shared helper.

Do not discard the adversarial inputs after a repair. Convert the characterization into a regression test for the agreed behavior and explain why its expectation changed. Removing the old example while retaining ordinary happy paths loses the exact counterexample that motivated the work. Also keep test names factual: a test called secure pagination does not become security evidence merely because a number was clamped.

## PC16-B: boundary ownership

A pagination parser should distinguish absent parameters from malformed present parameters. Parse a present value once, require finiteness and integer shape, and then apply a documented range policy. Empty strings, decimals, negative values, Infinity, and nonnumeric strings deserve independent cases. Whether excessive positive limits clamp or reject is a contract choice rather than an accidental consequence of Number coercion.

The ordering helper owns representability after receiving valid current neighbor coordinates. It should detect that no strict midpoint was produced and request a configuration operation. The route cannot reliably predict this without the same snapshot. Conversely, the shared helper should not be expected to interpret raw URL syntax or construct HTTP errors.

Return structured outcomes where they become meaningful: invalid request at parsing, rebalance needed at coordinate allocation, and stale configuration at persistence. This keeps conflicts from being mislabeled as malformed input. It also prevents a client from endlessly retrying an unchanged invalid query or automatically reordering a pipeline that another user already changed.

## PC16-C: executed composition limits

The revision helper spreads the supplied object before transition evaluates it. Runtime status can overwrite Closed with Draft; transition then sees Draft-to-Draft and uses its same-status path. The bounded lab executes those shared functions in that composition. Source inspection connects the composition to the service, but the runner does not instantiate the service or issue an HTTP patch.

The CSV runner exports a cell containing a bare carriage return and parses the result with the actual parser. The escape predicate omits carriage return while the parser treats it as a record boundary, so the round trip can produce two rows. This is a function-level result, not an executed browser download.

A service test should inject a repository holding a Closed job, call update with Draft and a valid title, and inspect persistence. A route test additionally establishes schema acceptance, authorization, response mapping, and unchanged state under the proposed rejection. Keep these tests distinct so a passing parser assertion is never advertised as full workflow coverage.

## PC17-A: an overwritten precondition

Direct Closed-to-Draft transition rejects because Draft is not an allowed destination from Closed. In the current composition, reviseJob spreads runtime changes including status. The intermediate snapshot is already Draft. The following transition asks for Draft again, so its no-op path never evaluates the original Closed edge.

A TypeScript descriptive-field parameter type does not delete extra properties at runtime. A wider variable or parsed object can retain status when spread. The correction is explicit projection and command ordering, not faith that a type annotation sanitizes input.

Draw original, revised, and transitioned snapshots and mark exactly when status changes. Saying validation is missing is too vague: a guard exists but sees an already-modified input. A useful regression test includes a valid title change alongside the illegal status so it also detects partial acceptance. A status-only assertion could miss the title being saved before rejection.

## PC17-B: atomic patch semantics

Project only permitted descriptive fields into the revision and preserve original status until transition checks the requested destination. Calculate one complete proposed value and save once after every check succeeds. If a valid title accompanies an illegal lifecycle edge, neither should persist.

A same-status descriptive update can still change title and updatedAt under an explicit policy. The lifecycle no-op does not necessarily mean the whole patch is a no-op. Conversely, an entirely unchanged patch may be defined as no-op, but that must be a deliberate tested choice.

A repository spy should observe one save for a valid combined patch and zero for an invalid one. A real adapter test is still required for atomic version behavior when introduced. The spy proves invocation discipline, not database isolation. Preserve the original persisted record for a deep equality assertion after rejection, including timestamps and fields the user did not edit.

## PC17-C: deterministic time and evidence

Capture one command timestamp for the accepted job and related audit event. Repeated calls to a moving clock can create confusing differences without useful meaning. An expected version protects the combined patch from overwriting a newer description or lifecycle update.

Pure tests cover projection, legal edges, same-status behavior, and unchanged inputs. Service tests cover captured time, repository calls, and stale-version handling. HTTP tests cover authenticated request shape, error representation, and returned version. The current bounded runner supplies only the shared-function evidence already described.

Rejection should not change updatedAt or consume a visible job version merely because a command was attempted. If rejected-attempt telemetry is required, record it separately from accepted domain changes. A final review should distinguish the timestamp of user intent, server acceptance, and observation. They answer different questions and should not be compressed into a single field whose meaning changes across success and failure.
