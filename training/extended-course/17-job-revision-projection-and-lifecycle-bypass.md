# 17. Job revision, projection, and lifecycle bypass

Read [job domain functions](../../packages/shared/src/job.ts), [JobService](../../apps/api/src/jobs.ts), and the job patch schema in [app.ts](../../apps/api/src/app.ts). This chapter studies a subtle composition problem: each helper can appear reasonable in isolation while their order lets a runtime field bypass the intended lifecycle guard.

## The pure lifecycle table is straightforward

A Draft can become Open or Closed. An Open job can become Closed. A Closed job can become Open. transitionJob returns the original object when the requested status already equals the current status; otherwise it checks the table and returns a new object with changed status and timestamp.

The same-status path is a deliberate no-op at the pure-function boundary. It does not update updatedAt. A test should assert object identity or timestamp preservation if that behavior is part of the contract. It should not assume every transition call creates a new version merely because it receives a new time argument.

createJob trims and requires title, sets Draft, and assigns supplied identity and time. reviseJob merges the supplied changes into the existing job, updates time, then requires and trims the resulting title. Its declared changes type lists descriptive fields, but the implementation spreads the actual runtime object it receives.

## The service passes a broader object

JobService.update accepts changes that can include status in addition to descriptive fields. It finds the organization-scoped job, passes the whole changes object to reviseJob, then, if changes.status exists, calls transitionJob with the revised object and that status. Finally it saves the result.

At runtime, the status property is included in the spread inside reviseJob. By the time transitionJob runs, revised.status can already equal the requested status. The same-status shortcut then returns without checking the edge from the original status.

For a Closed job patched to Draft, a direct transition would reject. The composed path first revises status to Draft, then asks for Draft from Draft. The source-bound lab executes this pure-function composition and confirms the mechanism. A full service or HTTP test remains a separate evidence boundary, though the selected schema permits draft, open, and closed values.

## A narrower type is not a field filter

TypeScript checks assignability at compile time but does not remove extra properties from an existing object passed to a function. The broader service changes object can satisfy a narrower structural type while still carrying status at runtime. Spreading it copies that property.

This is why a repair should explicitly project allowed descriptive fields or separate the status before calling reviseJob. A cast to the narrower type alone would not change the runtime object. The test should assert actual resulting status, not merely that the compiler accepts the code.

An explicit projection must also preserve partial-update semantics. Missing fields should not overwrite existing values with undefined unless the contract intentionally allows that. Construct only present supported fields or define a validated patch representation that distinguishes omission from explicit clearing.

## Order the operations around the original state

One proposed update flow reads the original job, validates a requested lifecycle edge against that original status, prepares descriptive changes, and returns a coherent new value. Another separates revise and transition commands entirely. Both avoid using an already-overwritten status as the basis for authorization of the edge.

If descriptive revision fails, no save should occur. If transition validation fails, no descriptive change should be persisted under an all-or-nothing patch contract. The current pure functions return new objects, which helps avoid in-place mutation, but the service still needs a clear rule for the combined command.

A test can patch title and status together with an illegal edge. Under the proposed atomic patch contract, the stored title and status remain unchanged. A repair that rejects the status after saving the title would satisfy neither the pure lifecycle expectation nor the combined-command guarantee.

## Timestamp semantics need a decision

The current service calls now for revision and again for transition when status is supplied. Because the revised status can already equal the target, the transition may return the revision timestamp. Under a repaired sequence, the second call could become the stored timestamp unless the operation captures one time.

Choose whether one accepted patch has one operation timestamp. If so, capture now once and pass it through preparation. A sequence-clock test can detect accidental multiple reads. If different timestamps are intentional, explain what each represents rather than relying on tiny incidental differences.

A same-status patch with descriptive changes is another useful case. It should update the description and timestamp according to the revision contract even though the lifecycle action is a no-op. Keeping revision and lifecycle semantics separate makes this case easier to specify.

## Persistence introduces another race

The selected job repository interface supports find and update, but the service does not show an expected-version parameter in this path. Two updates based on the same original job can therefore require a concurrency contract in a future adapter. Fixing the status-spread bypass does not automatically prevent lost descriptive updates.

A proposed version field can protect the combined patch. A stale update should return a conflict rather than silently overwriting a newer title or status. The client can then refresh and ask the user to reapply meaningful changes. Automatic retry is safe only if the patch's semantics remain valid against the new state.

Do not broaden a small lifecycle repair into an unreviewed persistence rewrite. The course asks you to identify the second concern and plan its evidence separately. A focused patch can fix projection first while explicitly retaining the existing concurrency limitation.

## A source-bound service experiment

A successor lab should instantiate the actual JobService with a controlled repository and deterministic now and id functions. Supply a Closed job, call update with Draft, and record the object passed to update. The baseline should characterize the current composition; a copied repair candidate should reject before repository update.

The Node pure-function runner does not load JobService because the service has runtime workspace imports and TypeScript constructor parameter properties. A proper loading strategy must preserve those semantics rather than manually rewrite the service into an unnoticed imitation. A compiler or explicit declared transformation can be used when available, with scope recorded.

An HTTP test should also cover schema acceptance, organization scope, status mapping, and response behavior. The schema permits Draft as a patch status, but that alone is not proof that every route outcome was executed. Keep source tracing and runtime evidence clearly labeled.

## Independent exercises

Exercise PC17-A: trace Closed-to-Draft through direct transition and through revise-then-transition. Explain why a narrower TypeScript parameter type does not remove the runtime status property.

Exercise PC17-B: design an explicit descriptive-field projection and an atomic combined patch contract. Include an illegal edge with a valid title change and a same-status descriptive update.

Exercise PC17-C: propose deterministic timestamp and version semantics for job updates. Specify separate pure-function, service, and HTTP tests without claiming the current lab executes all three.
