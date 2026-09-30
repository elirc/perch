# 05. Session lifetime, capabilities, and object scope

Read [SessionService](../../apps/api/src/sessions.ts), [the auth repository](../../packages/db/src/auth.ts), [shared capabilities](../../packages/shared/src/auth.ts), [object policies](../../packages/shared/src/object-policy.ts), and the authorization helpers in [app.ts](../../apps/api/src/app.ts). This chapter separates identity lookup, session validity, organization scope, role capabilities, and object visibility. A single authorized boolean hides too much to support a useful review.

## Begin with the actual sign-in contract

The selected SessionService accepts an email and organization identifier. It finds a user by email, finds that user's membership in the organization, and returns undefined if either is absent. It then creates a session with an injected identifier, injected token, and an expiry eight hours after the injected current time.

No password or external identity proof is checked inside this selected method. The current demo server uses demo repositories and generated tokens. Explain this as the inspected demo sign-in contract rather than presenting it as production identity assurance. A future identity-provider integration would need a verified subject and a mapping to local membership; merely keeping the same response shape would not establish that assurance.

The in-memory email lookup compares lowercased strings. It does not trim them in that method. Request-schema validation and any caller normalization are separate boundaries. A test should distinguish case variation from surrounding whitespace rather than assume every familiar normalization occurs everywhere.

The service's now dependency is useful for deterministic tests. Supply a fixed valid timestamp and calculate the expected expiry exactly eight hours later. Include a date-boundary case, such as a start late in the UTC day, to ensure the expectation follows elapsed time rather than a same-day string edit. The course does not need a live clock to establish this arithmetic.

## Session storage and principal reconstruction

The in-memory repository stores sessions keyed by token. principalForToken looks up the session, rejects it if absent or if expiresAt is less than or equal to the supplied now string, then looks up the current membership for the stored user and organization. If membership exists, it constructs a principal with that membership's role.

This means the role in the returned sign-in response and the role in a later principal are not necessarily a permanently frozen snapshot. The repository consults membership again. A controlled test can replace a membership with a different role and ask the same session token for a new principal. The expected role follows the current membership under this implementation.

The expiry comparison is a string comparison. The service produces normalized ISO timestamps for its sessions, and a consistently normalized now value supports chronological lexical ordering for that representation. Do not generalize this into a claim that arbitrary date strings compare chronologically. A malformed or differently formatted timestamp is a separate input-contract question.

At exact expiry, the selected comparison rejects the session. Just before expiry it can still produce a principal if membership exists. Just after expiry it rejects. These three cases are easy to state and valuable to test because off-by-one misunderstandings can make a session appear valid longer than intended.

## Organization scope precedes capability usefulness

The route helper obtains a bearer token, asks for a principal using the current time, checks organization identity, and checks the requested capability. A principal from organization Cedar should not gain access to organization Birch merely because its role includes candidate read. Capability and tenant scope are separate requirements.

Create two organizations with deliberately similar object identifiers in a fixture. This prevents an accidental global lookup from passing unnoticed. The in-memory recruiting repository's findCandidate and findApplication methods compare the object's organization with the requested one, providing another selected boundary. A route test should verify the composition rather than assume either layer makes the other irrelevant.

A missing token, expired token, wrong organization, and insufficient capability may all deny access, but they are different causes. For educational tests, record which helper branch is expected and what observable response the route produces. Do not infer a particular HTTP status from a domain helper alone without reading the route's response handling.

## Roles are labels for capability sets

The shared capability table gives admin all listed capabilities, including organization management. Recruiter and hiring_manager share the selected job, candidate, and interview capabilities. Interviewer has job read, candidate read, and interview score, but not the selected management capabilities.

A table-driven test can enumerate all four roles against all six capabilities. That yields twenty-four decisions. Write the expected sets explicitly so a change in one role is visible during review. If a future product requirement distinguishes recruiters from hiring managers, the current identical sets should be treated as the baseline rather than a hidden difference invented by the course.

The can helper checks capability membership, and requireCapability throws when it is absent. Neither function knows a specific candidate or interview. This is why object policies exist separately. Giving Interviewer candidate read does not mean every candidate in the organization should be visible to every interviewer under the selected object rule.

## Object visibility depends on relationships

canReadCandidateObject permits non-interviewer roles under its selected logic. For an interviewer, it collects application identifiers for the candidate and checks whether any interview for those applications includes the principal's user identifier in panelMemberIds. canReadApplicationObject similarly checks an interview assignment for the application.

The helper functions do not independently filter every supplied row by organization. Their callers must supply appropriately scoped applications and interviews, and the route helper must establish organization scope. A pure helper test can prove its relationship rule for a supplied collection without proving the caller supplied the right collection.

Use a fixture with candidate C1, applications A1 and A2, and interviews I1 and I2. Assign the learner's principal to I2 only. If I2 belongs to A2 and A2 belongs to C1, candidate visibility is allowed. Move I2 to another candidate's application and the result changes. This relational trace is more informative than a role-only assertion.

## Construct a layered authorization worksheet

Give the worksheet columns for token presence, session expiry, organization match, capability, candidate or application relationship, and repository organization check. Each case should alter one column while keeping the others valid. Then add combined-invalid cases only to verify rejection order or response consistency.

For example, an interviewer with a valid session in Cedar has candidate read but may lack any panel assignment for C1. That case reaches the object policy and should be denied under the selected relationship rule. An admin with the same valid organization context bypasses the interviewer-specific relationship condition in that helper, but still depends on the surrounding scope checks.

A test that only checks admin success and missing-token failure leaves most of this contract unexamined. The useful middle cases are valid identity with wrong organization, valid capability without object relationship, and changed membership role under an existing token.

## Propose identity assurance without rewriting the lesson

A production-oriented extension should start with a verified authentication result from an identity system, not accept a supplied email as proof of control. It should define session revocation, expiry representation, membership changes, and token handling. Those are proposed requirements, not claims about the current demo.

Keep secrets out of examples and reports. Synthetic tokens such as token-for-cedar are sufficient for controlled tests; actual bearer tokens should not appear in a course worksheet. When reporting a failed authorization experiment, record the case identifier and response category rather than credential values.

The goal is to understand where authority comes from and how it is narrowed. A good design preserves that chain clearly enough that a reviewer can identify which layer is responsible for each denial.

## Independent exercises

Exercise PC05-A: compute an eight-hour expiry from a fixed timestamp and predict before, equal, and after cases. Explain the representation assumption behind the repository's string comparison and the effect of changing membership role.

Exercise PC05-B: construct the twenty-four capability decisions, then add an interviewer candidate case that passes capability but fails object visibility. Trace the application and interview relationships explicitly.

Exercise PC05-C: design three route-level authorization fixtures for wrong organization, expired session, and missing panel assignment. State which lower-level facts each fixture assumes and which HTTP outcome still needs execution.
