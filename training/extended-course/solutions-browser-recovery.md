# Review guide: browser recovery and truthful presentation

This guide reviews chapters eighteen through twenty-five. These solutions are proposed interaction contracts grounded in selected source behavior. They do not claim that a browser or React test suite was executed.

## PC18-A: attempt lifetime

A retry after pending or network-unknown submission should reuse the logical attempt key and normalized payload. A genuinely changed application intent should obtain a new key under a visible product rule. The server composite includes organization and job, so the same client key on another job maps to another entry. Returning to the first job with the old key can find its earlier promise again.

The component ref persists one generated key during its mounted lifetime. That is not a durable draft record or a payload-bound operation. The service map excludes payload content from its key, so changing fields while retaining organization, job, and key can replay the earlier result.

Label component mount, selected job, draft revision, submitted payload, and server identity separately in the diagram. Always rotating the key after uncertainty can duplicate an operation; always retaining it for new intent can return an unrelated old receipt. Recovery depends on knowing which of those cases the user means.

## PC18-B: late response ownership

Mutation variables should capture submitted job, draft, and attempt identity. If J1 completes after selection changes to J2, the result still belongs to J1. Display a receipt labelled J1 or store it under J1's attempt record; never present it as evidence that J2 received an application.

Reset the draft only if its current revision matches the submitted revision. A late success must not erase newer writing. Pending indicators should identify the affected operation rather than imply all currently visible fields belong to it.

Use deferred promises for the proposed component test: submit J1, select and edit J2, resolve J1, then assert receipt ownership and preserved J2 fields. A fake-fetch helper test cannot establish these React state transitions. This is the next integration boundary after request construction, and the report should identify it as unexecuted rather than disguise it as another transport assertion.

## PC18-C: recovery categories

Distinguish validation rejection, confirmed unavailable job, confirmed acceptance, and unknown mutation outcome. A generic Error can represent a checked HTTP failure or a network interruption after server persistence. It does not prove that no candidate or application exists.

The current map retains fulfilled undefined outcomes. Reopening a job does not invalidate that same composite entry automatically. A proposed protocol must specify expiration, new-attempt behavior, or versioned availability decisions. Browser wording should follow the chosen policy.

A stored outbound receipt record supports notification intent, not external email delivery. Offer outcome lookup or retry under the same intent, followed by an explicit new-intent action when appropriate. One undifferentiated Retry button cannot express these choices safely. The solution should name the evidence required before clearing the form or claiming that the application failed definitively.

## PC19-A: board projection

For J1 applications in Applied, Interview, and an unknown stage, grouping against its two known stages produces two columns and omits the unknown-stage record. A J2 application should be excluded by the job filter before grouping. Grouping does not create a recovery column or independently establish stage order.

Count organization records, job-filtered records, and grouped records separately. A difference between the latter two exposes unknown stage references. Calling the grouped count the complete cohort would hide that condition.

Use supplied stage order that differs from identifier order. This prevents a faulty sorting assumption from passing accidentally. A proposed board can include an invalid-reference area, but that is a new presentation contract. The current helper-level runner establishes projection behavior only; it does not prove what a user sees during stale-data refresh or an actual drag interaction.

## PC19-B: move and reorder feedback

Pending movement should identify the card and destination. Confirmed success can update or refetch the affected board. Conflict should preserve current server state and invite review. Unknown outcome should not trigger an automatic new move that assumes the first failed. Reorder has similar feedback needs but concerns configuration identity rather than one application version.

Capture submitted job identity. If J1 finishes after the user selects J2, invalidate J1's data and preserve J2's current interaction. A callback using mutable selection needs a controlled late-response fixture.

A proposed accessible interaction announces the accepted destination and restores focus to the moved card or stable board control. Test this in the component layer. A transport assertion on destinationStageId does not establish focus, pending controls, or conflict wording. Credit depends on naming those separate tests rather than treating all successful request construction as complete interaction evidence.

## PC19-C: scope and configuration versions

A proposed application query can filter organization and job on the server and include both in cache identity. Merely renaming a key while keeping the same organization-wide request does not establish server scope or reduce transferred data. The route must still enforce the intended object visibility.

A reorder command should carry expected configuration version, moved stage, and intended neighbor. On conflict, refetch and display the new layout before accepting another intent. Silent rebasing can move a stage relative to a configuration the user never reviewed.

Current facts include organization-wide applications, local filtering, fixed movement reason, and selected stage/application invalidation. Proposed improvements include explicit feedback, focus recovery, pipeline versions, and complete orphan visibility. A useful submission labels these categories and identifies the smallest server and component fixtures needed for each.

## PC20-A: fulfilled errors and malformed success

Fetch can fulfill with a 403 response. Returning that Response without checking ok can trigger a mutation success callback even when the business command failed. A rejected network promise is different because no normal response is available. Malformed successful JSON is a third case requiring runtime validation.

The selected collaboration paths parse JSON without the checks needed to establish an array contract. A proposed helper should check status, validate expected success shape, and preserve a sanitized structured failure. Converting an error object into an empty notification list falsely implies the user has no notifications.

Test all three failure classes separately. A status check does not validate successful JSON, and a TypeScript assertion performs neither check. For mutations, preserve unknown outcome when response loss could occur after persistence. An error category should guide recovery rather than merely change the color of a generic message.

## PC20-B: two drafts and one late failure

Submission A captures draft revision ten. Before it fails, the user edits revision eleven into B. A's failure belongs to A and must leave B untouched. Immediate reset loses A before acceptance evidence; a late unconditional reset risks deleting B as well.

Retain the submitted snapshot for recovery. Clear fields only when confirmed success corresponds to the current unchanged revision. If the user has moved on, show a non-destructive notice for A and offer explicit restoration without replacing B automatically.

The proposed test controls promise resolution rather than sleeping. Assert field contents, displayed operation identity, and submission count. Checking only the presence of an error string can miss data loss. The current immediate reset is a source observation; revision-aware preservation remains proposed behavior until a component fixture and implementation establish it.

## PC20-C: authoritative mentions

The component submits an empty directory. The resolver matches text handles against that directory, so this path resolves no recipients even if the comment contains apparent mentions. Do not fix that by inventing identities from arbitrary strings. Resolve authoritative organization-scoped users under an explicit access policy.

Notification cache identity should include principal scope, and account changes should remove inaccessible cached content. A mark-read command sends notification identities while the server derives recipient identity from the principal. The selected repository already checks organization and recipient; a future UI should preserve that boundary.

Refresh comments and notifications according to accepted effects. Comment acceptance alone does not prove another browser refreshed or external delivery occurred. Repeated mark-read tests should preserve the first read timestamp and report no new changes. Render failed or loading notification state distinctly from a known zero count.

## PC21-A: decimal money input

The form converts a string with Number, multiplies by one hundred, and rounds before posting USD integer cents. The route checks integer positivity and the domain checks positivity. A browser constraint does not replace either check, and route-valid cents can still reflect an unintended rounding policy.

Choose an explicit rule. For example, permit at most two fractional digits and parse digits into cents without silently rounding extra precision. Reject empty, nonfinite, negative, and excessive inputs with field feedback. If rounding is intended, display the resulting amount before confirmation.

Use 10, 10.00, 10.005, empty input, and a large amount as separate fixtures. The exercise does not establish international currency minor-unit rules: the selected interface hardcodes USD. A correct answer states the supported currency scope and distinguishes input representation from the stored amount.

## PC21-B: approver and response fixtures

Split, trim, and empty-filter steps preserve duplicate identities. A proposed form can flag the repeated entry and ask for resolution. Sorting or silently deduplicating can alter ordered approval semantics without the user's knowledge.

An HTTP error body cast into offer state may lack decisions or approverIds. Reading their lengths can fail rather than display rejection. Validate a successful offer before installing it into state, and retain entered amount and approvers when the request fails.

Fixtures should cover valid draft, empty approvers, duplicate approver, non-success JSON, malformed successful JSON, and network rejection. Identify which the current route catches and which require client handling. Parsing JSON is not proof that a draft exists. A reviewer should reject any UI state that presents a partially shaped error object as an accepted offer.

## PC21-C: command lifecycle

Draft, submit, decide, send, and record candidate response are separate intents with different state and authorization requirements. A proposed UI should expose valid commands from a current versioned offer and bind them visibly to the selected application. A manually typed identifier is not proof the user reviewed the intended candidate.

After unknown draft creation, recover the original creation intent before making another. After unknown approval, recover that decision rather than approve a newer round automatically. Conflict should display changed terms before accepting another decision.

Local Sent still requires separate delivery evidence if the UI promises dispatch. Candidate acceptance requires attributable candidate interaction if that is the agreed requirement. The selected management workflow does not supply those guarantees. A strong design names the missing boundaries and tests instead of presenting them as completed features.

## PC22-A: raw versus unique selection

The shared bulk validator deduplicates before checking the unique-item bound, while the route bounds the original array. One hundred and one repeated identifiers can fail at the route even though the helper would reduce them to one. State which boundary receives each fixture.

Default pipelines generate stage identifiers. The literal rejected is not necessarily the identifier of the stage labelled Rejected. A multi-job command needs either an explicit destination per job or a documented server-resolved semantic operation. Display names alone can be renamed or repeated.

Show raw, unique, and accepted counts separately, and retain the exact submitted selection for reconciliation. Do not apply a stage from one job to every selected application and then call all resulting failures transient. The destination relationship is a business validation issue independent of transport reliability.

## PC22-B: partial batch outcomes

The route processes sequentially. Undefined move results can create failed rows and continue; thrown failures can stop later work after earlier writes. The echoed key is not evidence of replay storage. A fresh UUID on every click prevents recognition of the same retry intent.

A proposed protocol records stable batch identity and per-item states: not started, accepted, rejected, and unknown. After one known success and a lost response, recover that ledger rather than resend everything as a new operation. Without durable recovery, tell the user reconciliation is needed.

Zero succeeded describes a known result set with zero accepted items. It does not represent a 403, malformed JSON, or absent results property. Render request-level failures explicitly and preserve selections. A useful test asserts that no selection clears merely because fetch fulfilled or json parsing returned an object.

## PC22-C: authenticated export

A plain anchor does not construct the Bearer header used in the selected API helpers. That is source evidence about request construction, not an executed browser observation. A proposed export fetches with authentication, checks status and content, creates a download blob, and releases its object URL afterward.

The server must apply intended object-scope parity with list and detail. Adding a header fixes neither interviewer filtering nor organization binding. Test an interviewer who may see only one of several organization candidates and compare the exported identity set.

Include failure cleanup and avoid announcing completion before valid bytes exist. Use synthetic records. A filename ending in csv does not prove valid CSV content; parse the response and compare headers and rows. Authentication, authorization, formatting, and browser delivery require distinct assertions.

## PC23-A: report states

Before job selection, show an instruction rather than an empty-cohort claim. Pending data needs a loading state. Failed data needs an error and retry path. A loaded empty cohort can truthfully show zero, while a nonempty report should expose numerator and denominator with the rounded percentage.

The current zero fallback before data arrives collapses those meanings. Hold a proposed component response unresolved and assert the caption does not claim an actual zero cohort. Then resolve an empty response and verify the state changes.

Accessible text such as three of seven applications currently meet this rank criterion is more informative than a colored forty-three percent. It also exposes the metric definition. The selected algorithm describes current stage rank, not a demonstrated historical conversion journey; the caption must not silently promise the latter.

## PC23-B: percentages and backward moves

One of three and two of six both round to thirty-three percent, hiding different sample sizes. A backward-moved application can cease contributing to a later stage's count despite having visited that stage previously, because the algorithm compares present rank.

Use Applied, Interview, and an unknown-stage application. The unknown stage remains in the total denominator but satisfies no known rank threshold. Calculate independently before consulting output. This catches an implementation that silently drops unknown references from the denominator.

Historical conversion requires event definitions, cohort timing, repeated-stage policy, and terminal outcome semantics. Relabelling current-rank output cannot supply those. Credit depends on distinguishing the implemented metric from the desired report and explaining why a plausible chart is not a sufficient oracle.

## PC23-C: freshness evidence

Creation changes cohort membership, movement changes current rank, and reorder changes rank meaning. A proposed invalidation map includes the relevant job report for all three. Current board callbacks invalidate stage and application keys, which does not itself establish refreshed funnel data.

A controlled query-client fixture loads a report, completes a mutation, and observes a refetch or correct explicit cache update. Bind invalidation to submitted job identity if selection changes. Configure relevant query behavior rather than assume library defaults.

The declared queryCount field describes teaching-level route calls, not measured SQL statements or latency. Freshness, performance, and metric correctness are separate conclusions. A report can be fast and wrong, current and expensive, or accurate for a stale snapshot. State precisely which property each test establishes.

## PC24-A: lost page envelope

With twenty-six candidates and a page size of twenty-five, returning only items can omit one candidate while discarding total and cursor metadata. The interface may look complete even though it received one page.

A proposed directory exposes the envelope with explicit navigation or deliberately retrieves all pages under a bounded contract. Full retrieval needs cancellation, a maximum, and failure behavior; do not hide an unbounded loop behind a simple list helper. Preserve server ordering and cursor semantics.

Creation, relevant edits, and merging affect both directory and search views. Specify their invalidation separately. Assert twenty-six distinct identities across pages, not merely twenty-six rendered names that could include duplicates. A count-only check can pass while a missing record is replaced by a repeated one.

## PC24-B: captured application intent

Capture candidate, job, and draft revision for each operation. Late results belong to those values even when selection changes. Clear only a matching unchanged draft after confirmed acceptance; preserve submitted and newer drafts after uncertainty or rejection.

For application, display candidate and job before submission and distinguish duplicate-application rejection from network uncertainty. A newly generated key must not disguise a retry as a new business operation. Local validation helps feedback but does not replace server authority.

The component fixture submits C1 to J1, switches to C2 and J2, then resolves the original request. Assert receipt identity, preserved C2 fields, and affected cache entries. This measures operation ownership, which a URL assertion cannot establish. If the interface cannot retain both drafts, state that limitation explicitly rather than silently discard one.

## PC24-C: candidate identity and merge

Application uniqueness uses organization, candidate identifier, and job identifier. Two candidates sharing email can still create distinct applications. Reapplying one candidate to the same job violates the selected rule even if descriptive fields changed.

A merge proposal must handle direct candidate references on applications and comments, plus indirect references through application-linked interviews and offers. If both candidates applied to the same job, simply replacing candidateId creates a uniqueness conflict. Decide how to resolve it before any mutation.

Preserve an audit linking source and survivor identities, field decisions, and affected records. Denial leaves every field and relationship unchanged. The capstone expands this design; the documentation does not install a merge endpoint. Silently deleting a candidate and its history fails the preservation criterion even if the resulting candidate list looks tidy.

## PC25-A: wall time and instant

Datetime-local supplies a local wall-time string without an explicit zone. Date construction followed by toISOString converts under the browser environment. A timezone-controlled fixture must state its zone and expected instant, especially if ambiguous or nonexistent local times are in scope.

The route requires a datetime and integer duration from fifteen through four hundred eighty. The shared constructor has narrower checks, so compare UI, route, and domain separately. Conversion failure before fetch is not server rejection.

A proposed scheduler displays interpreted timezone and instant before confirmation. Test invalid input, an ordinary time, and duration boundaries. The transport runner checks submitted values; it does not establish browser date-control behavior. Avoid claiming deterministic scheduling from a test that depends silently on the machine's local timezone.

## PC25-B: assignment as access

Panel identities should come from authoritative organization-scoped selection. Splitting strings does not prove users exist or may see the candidate. The stage must also belong to the application's job rather than merely be nonempty.

Panel assignment affects interviewer visibility in the selected policy, so scheduling is an access-granting operation. Assert that a valid assignment grants exactly the intended scope and that invalid or cross-organization assignment changes neither interview state nor access.

Capture submitted application identity. If selection changes while pending, display and invalidate for the original application. Current manual identifiers and minimal feedback do not establish authoritative selection or relationship validation. Those are proposed acceptance criteria requiring service and component evidence.

## PC25-C: truthful scorecards

The current interaction supplies rating four and recommendation yes while collecting prompt text. A proposed form should let the interviewer deliberately choose each value, review feedback, and confirm under panel identity. Do not present fixed defaults as considered evaluation without visible confirmation.

Define private-feedback read policy separately from submission permission. Candidate visibility is not a complete scorecard privacy contract. The selected repository constrains interview/interviewer uniqueness; unknown response should recover the existing submission rather than blindly create another.

Include unauthorized scorer, duplicate scorer, changed panel, invalid route rating, and draft preservation fixtures. Decide whether editing submitted feedback is permitted and how it is audited. These are explicit design decisions; the course does not install an editor or execute browser privacy tests.
