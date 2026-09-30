# 11. Interview assignment and scorecard invariants

Read [interview domain functions](../../packages/shared/src/interviews.ts), [InterviewService](../../apps/api/src/interviews.ts), [the in-memory repository](../../packages/db/src/interviews.ts), and the interview routes in [app.ts](../../apps/api/src/app.ts). This chapter separates scheduling validity, panel assignment, request authorization, and duplicate-scorecard prevention. These rules live at different boundaries and need different fixtures.

## Scheduling normalizes the panel

scheduleInterview deduplicates panelMemberIds with a Set, requires at least one remaining panel member, and rejects a duration below fifteen minutes. It returns a new Interview containing the supplied fields, generated identifier, and deduplicated panel list. The caller's original panel array is not rewritten by this operation.

The duration boundary is inclusive at fifteen. A fixture with fourteen should reject, while fifteen can succeed if the panel is nonempty. Repeating the same panel identifier does not make an empty panel, but it results in one unique member. A test should assert both returned values and unchanged input so normalization does not accidentally mutate caller-owned data.

The selected pure function does not validate every plausible scheduling rule. It does not parse scheduledAt, check calendar conflicts, verify application existence, or prove that each panel member belongs to the organization. Some request-shape constraints may be applied by the route schema, but relationship and calendar guarantees need explicit source or tests rather than assumptions based on the function name.

## Application and stage relationships deserve a contract

An Interview carries organizationId, applicationId, and stageId. Those fields describe intended relationships, but a type declaration alone does not verify the referenced records. InterviewService.schedule delegates the constructed value to createInterview without looking up the application or pipeline in the selected method.

A proposed scheduling contract can require an application in the same organization and a stage belonging to its job. It can also decide whether the application must currently be in that stage. These are different rules: membership in a pipeline does not necessarily mean current position, and current position can change after scheduling.

Use synthetic applications in two organizations and stages in two jobs to design a relationship matrix. A good fixture includes a structurally valid request with a mismatched relationship, because malformed JSON would fail too early to test the domain association. Keep the proposed rule clearly separate from the current selected service behavior.

## Score submission first checks assignment

InterviewService.score finds the interview using organization and interview identity. It returns undefined unless the interview exists and its panelMemberIds includes the supplied interviewer identifier. Only then does it call submitScorecard and persist the result.

This is an object-specific rule layered after route capability authorization. A principal can possess interview-score capability yet be unassigned to this particular interview. The route passes principal.userId as the interviewer identity, so ordinary callers do not choose that identity through the scorecard payload in the selected handler.

A service fixture should cover missing interview, wrong organization, unassigned user, and assigned user. The first three should avoid scorecard creation under the selected path. A pure submitScorecard test alone cannot prove assignment because that function receives already-selected identifiers and has no repository lookup.

## Written feedback is a runtime invariant

submitScorecard rejects feedback that becomes empty after trimming. It returns trimmed feedback, the supplied identifier, and the supplied timestamp. The selected function relies on TypeScript types for the declared rating and recommendation unions rather than checking every possible runtime value inside that function.

A TypeScript compile-time type can prevent many ordinary callers from passing invalid values, but untrusted JSON and JavaScript callers require runtime validation at an entry boundary. The route schema provides its own selected constraints; a direct domain-function test should not assume it ran. This is why a test report must name whether it exercised the schema, service, or pure function.

The actual-source domain lab verifies trimmed feedback and whitespace rejection. It does not claim to typecheck the project or validate every rating and recommendation through HTTP. Its Node type-stripping mode executes runtime code after erasing types, making the boundary especially explicit.

## Duplicate scorecards are a pair rule

The in-memory repository rejects a scorecard when another stored row has the same interviewId and interviewerId. A different scorecard identifier does not bypass that pair check. A different interviewer for the same interview can submit another scorecard under this repository rule.

The repository does not itself recheck panel membership. InterviewService provides that check on its selected path. A direct repository caller can therefore construct a row without going through assignment validation. A stronger persistence design may add relational constraints or move the accepted command boundary, but the current composition should be described accurately.

A concurrency proposal for a database adapter should enforce pair uniqueness atomically. A read-before-insert check without a unique constraint or equivalent transaction can race. The current in-memory method performs its check and insertion without an await in between, which is a different execution model from a remote database adapter.

## Identifier collisions are separate from duplicate pairs

The repository stores scorecards in a Map keyed by scorecard.id. Pair uniqueness protects one semantic relationship, while identifier uniqueness protects another. If a caller supplies a colliding identifier for a different pair, the map assignment can replace an existing value under the selected storage semantics.

The normal service uses an injected identifier generator, so the intended generator should avoid collisions. A deterministic test generator must also produce distinct values when several records are created. Using a constant id for every fixture can hide or create behavior unrelated to the rule under study.

A future durable adapter should define both primary identity and pair uniqueness. Error translation should distinguish an expected already-submitted scorecard from an infrastructure or identifier-generation defect where appropriate. Do not collapse every persistence exception into a friendly duplicate message without evidence.

## Scorecard revision is a new workflow

The selected repository prevents a second scorecard for the same pair; it does not expose an update or revision method. If a product wants interviewers to edit feedback, that requires a versioned revision contract rather than simply disabling duplicate prevention.

A proposal should decide whether the original submission remains auditable, who can revise it, whether other panelists can see drafts, and how a recommendation change affects downstream decisions. A simple teaching extension can add immutable revisions with a current pointer, but it must preserve assignment and organization scope.

Use an independent exercise to design one revision command with an expected version and all-fields-unchanged rejection. A stale edit should not overwrite a newer accepted revision. This connects scorecards to the optimistic application-move concepts without assuming they currently share the same version mechanism.

## Evidence and tests already present

The shared test file includes panel deduplication and required feedback. The API test schedules an interview and submits an assigned panelist's scorecard through the in-process app. Reading that test shows an intended scenario, not that it ran during this installment. The new domain runner executes selected pure functions and in-memory repositories separately.

A complete test plan adds negative assignment cases and relationship validation according to the chosen contract. It should also close the app in host tests and use deterministic time and identifiers. Runtime evidence must remain distinct from static typechecking, which the Node type-stripping runner does not perform.

## Independent exercises

Exercise PC11-A: build panel and duration boundary fixtures, then a proposed application-stage-organization relationship matrix. Separate existing checks from new requirements.

Exercise PC11-B: trace capability, panel assignment, feedback validation, and pair uniqueness for an assigned and unassigned interviewer. Identify which layer each negative fixture reaches.

Exercise PC11-C: design a scorecard revision extension with version checking and immutable audit history. Include identifier collision and stale-edit cases without claiming the current repository supports revisions.
