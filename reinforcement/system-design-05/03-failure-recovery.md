# Failure and recovery: Perch

This is a tabletop and integration-planning lab. It introduces no deliberate application defects and does not run infrastructure.

## Worked timeline

| Event or failure point | Authoritative/durable state | User or worker consequence |
|---|---|---|
| Candidate submits operation K | Application and notification intent commit | Return stable application identity |
| Response is lost | Application still exists | Show uncertain/pending status |
| Same K is retried | Return existing receipt | Do not create a duplicate applicant |
| Worker sends notification then loses acknowledgement | Delivery outcome may be uncertain | Retry/reconcile according to adapter contract |
| Recruiter loses access during an open page | Server authorization changes | Later reads must use current trusted policy |

The invariant across the timeline is **A retry of one accepted application intent does not create a second application, and private candidate data is released only through authorized recruiter reads.**. Mark which transitions are atomic, which are observations, and which can be delivered again. A repeated message and a repeated effect are not the same thing. Selection, claiming, execution, committing, and acknowledging should remain separate words until the actual implementation proves they share a boundary.

## Focused proof plan

Inject failure between application acceptance and the client observing its result, then repeat the same logical identity. Separately stop the receipt worker and verify that accepted applications remain queryable while notification age increases. For privacy, assert the raw response for a disallowed recruiter and test two organizations, not only a hidden UI element.

Preserve the fixture and initial state. Inject one failure at a named point, inspect all relevant effects, then recover using the same logical identity when the contract requires it. A test that only checks an exception can miss leaked durable changes. A test that mocks the critical repository may assume the property it was intended to establish.

## Three additional disturbances

**Dependency unavailable:** choose the dependency this design actually needs. Specify whether the operation fails, queues durably, serves a permitted stale read, or continues in a reduced mode. Define a bound on fallback work so recovery does not overload the next dependency.

**Duplicate or reordered input:** reuse an operation/event identity and vary delivery order. Explain which replays are harmless, which conflicting payloads must be rejected, and which outcomes require reconciliation. Do not promise exactly-once transport when the guarantee is really one durable effect per accepted identity.

**Old worker or client resumes:** let an earlier owner finish after scope, revision, session, or lease ownership changes. Identify the check at application/commit time that prevents obsolete work from taking ownership. Cancellation at launch is not enough to explain this case.

## Recovery and observability

Measure accepted submissions, deduplication conflicts, oldest notification intent, terminal delivery failures, authorized-search latency, and empty-result frequency separately. Do not log full resumes or private notes as convenient debugging payloads.

Set a hypothetical recovery objective for the authoritative dataset and a separate one for rebuildable projections. State the allowable data-loss window (RPO) and time to useful restored service (RTO), then describe a restore rehearsal that could measure them. Do not claim those objectives are achieved merely because a backup command exists.

After a restore, decide how outstanding receipts, delayed events, and external effects reconcile with the restored state. A database restored to an earlier point can forget a previously accepted operation while an external effect still exists. The recovery plan needs that case, not only row counts after restoring a file.

## Handoff artifact

Write one page containing the failure trigger, expected durable state, exact identity used on retry, distinguishing observation, recovery action, and remaining uncertainty. A teammate should be able to tell whether your evidence comes from source reading, a pure model, a database exercise, or an external integration. Human learning and runtime guarantees remain separate assessments.
