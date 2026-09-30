# 30. Authorization contract suite and safe denials

Use [route authorization](../../apps/api/src/app.ts), [capabilities](../../packages/shared/src/auth.ts), [object policies](../../packages/shared/src/object-policy.ts), and [repository scopes](../../packages/db/src/recruiting.ts). This studio designs a coherent test suite across sibling routes. It builds on earlier source findings without assuming that one correct helper makes every entry point safe.

## Define the protected object and action

A capability names an action category such as candidate read or job manage. An object relationship narrows which candidate or application an interviewer can see. Organization binding narrows the tenant context. A contract suite should keep these dimensions explicit rather than produce one giant allowed boolean with no explanation.

For each route, identify the principal source, organization parameter, primary object identity, related objects, required capability, and response projection. Include list, detail, export, comments, interviews, offers, stages, and reports where their contracts differ. A route can return data about an object indirectly, so the inventory should follow relationships rather than only URL nouns.

The suite should use synthetic Cedar and Birch organizations with intentionally similar object IDs and distinct users. This makes accidental global lookup visible. Globally unique IDs may reduce accidental collision but are not a substitute for checking that an object belongs to the authorized scope.

## Construct negative fixtures that reach the right layer

A missing-token case tests authentication handling but cannot prove object-level authorization. A valid interviewer in Cedar with candidate-read capability and no panel assignment reaches the object policy. A valid recruiter in Cedar requesting a Birch job through a Cedar stage route reaches the job-binding question.

Keep all earlier conditions valid when targeting a later guard. Otherwise a removed object check can go unnoticed because an earlier capability denial still rejects the request. This is the same test-sensitivity principle used in the expense course's relationship mutation, applied here to Perch's route composition.

A useful test report names the first intended denial and asserts that protected data and mutations are absent. Status code alone is insufficient if a response still contains sensitive fields or a denied command changed state before returning an error.

## Choose denial semantics deliberately

The selected routes use explicit forbidden responses for failed authorize calls and often not-found responses for failed object visibility. A proposed unified contract should decide when to conceal existence and when to report insufficient capability. The choice should be consistent across sibling routes without leaking object details through different error bodies.

Do not infer the policy from one route and apply it to every endpoint by assumption. Offer, stage, and bulk paths have their own selected control flow. A parity test can reveal differences, but a reviewer must decide which are intentional and which violate the desired contract.

For mutations, denial should leave relevant state unchanged. The suite should snapshot applications, stages, comments, notifications, and offers as appropriate. An error response after a partial unauthorized write would violate the contract even if the status code looked correct.

## Indirect projections need the same scope

CSV export, funnel reports, notification counts, and approval progress can reveal information without returning a full candidate object. A scope contract should define which aggregate or projection is permitted. For example, interviewer candidate visibility may need to apply to exports as well as the interactive list.

A test can compare the set of candidate identities represented by each permitted projection under a shared fixture. Counts and totals should not reveal out-of-scope records unless the product explicitly allows such aggregate information. The current course identifies source paths for review but does not invent a universal policy for every organization.

The important lesson is that projection does not automatically remove sensitivity. A row count, stage name, or offer status can still be meaningful data. Treat the projection's scope as a first-class requirement.

## Repository scope is defense, not a complete route contract

findCandidate and findApplication compare organization identity. Stage methods accept job ID without organization in their interface. Offer find scopes organization, while save replaces by identity. These interfaces provide different guarantees, so callers must not assume all repositories enforce the same boundary.

A proposed repository contract can require tenant scope in every object lookup and conditional mutation. Where an operation spans related objects, it should establish that all relationships belong to the same scope. A service precondition can be valid, but it must be explicit and tested rather than hidden in a comment.

A contract suite can test adapters directly and routes separately. Adapter tests establish storage scoping; route tests establish principal binding, capability, object policy, and response behavior. Passing one suite does not eliminate the other.

## Membership changes create time-dependent authority

The auth repository reconstructs principals from current membership, while interview assignments and comment recipients can outlive earlier membership decisions. A user losing membership or panel assignment should have a defined effect on subsequent reads and commands.

A controlled test can authenticate, perform an allowed read, change membership or assignment, and repeat the request with the same token. The expected result follows the chosen current-authority contract. A cached browser result may still display older data, which requires a separate session/cache invalidation policy.

Do not use a session response's role label as permanent authority in client code. The server's current principal resolution and object relationships remain authoritative. The UI can guide users, but it cannot enforce revocation by hiding controls alone.

## Mutation-based authorization review

A useful copied-source mutation removes one object check, swaps an organization parameter, or uses a global lookup. The contract suite should fail the specific negative fixture designed for that boundary. A compilation failure does not count as evidence that the authorization oracle detected the change.

Mutations should stay in disposable copies or explicit educational models. Do not weaken the real application to demonstrate a lesson. The current course's runners preserve original files, and future route mutation labs should maintain that ownership rule.

When a mutation survives, first ask whether the fixture reaches the changed code and observes the relevant data or state. Adding more random requests is less useful than constructing one precise counterexample.

## Independent exercises

Exercise PC30-A: build a route/object/capability matrix for list, detail, export, stages, and offers using two synthetic organizations. Identify the first intended denial for each negative fixture.

Exercise PC30-B: define safe denial responses and unchanged-state assertions for one mutation route and one indirect projection. Explain which existence information the contract intentionally reveals or conceals.

Exercise PC30-C: design a membership-change test and two disposable semantic authorization mutations. Separate repository scope, route binding, and stale client-cache evidence.
