# 21. Offer form money conversion and response shapes

Read [OfferWorkspace](../../apps/web/src/OfferWorkspace.tsx), [offer functions](../../packages/shared/src/offers.ts), and the offer schemas and routes in [app.ts](../../apps/api/src/app.ts). The small form creates several useful learning boundaries: decimal input becomes integer cents, text becomes an ordered approver list, and arbitrary response JSON is treated as an Offer for rendering.

## Trace compensation through representations

The form reads salary text from FormData, converts it with Number, multiplies by one hundred, and rounds. It sends salaryCents with hardcoded USD. The server schema requires a positive integer, and draftOffer checks positivity. These are related but distinct constraints.

A fixture should record input text, JavaScript numeric value, multiplied value, rounded cents, serialized JSON, and server-accepted integer. For ordinary whole-dollar inputs the path is simple. For fractional values, empty values through non-browser callers, or unusually large numbers, each conversion boundary needs explicit expectations.

The input has a minimum of one and no shown cent-step attribute. Browser number-input validity can therefore differ from a proposed fractional-salary workflow. A direct transport test bypasses that browser constraint, while an actual form test includes it. Name the boundary before claiming a particular decimal input is accepted.

## Rounding is a product rule

Math.round implements a specific numeric operation; it does not establish that rounding is the desired compensation policy. A proposal might reject more than two decimal places, accept exact cents, or store a textual decimal for server parsing. Choose a rule appropriate to the exercise and state it clearly.

Do not introduce current exchange rates or financial advice. The learning goal is representation correctness. A synthetic amount such as 1234.56 is sufficient to compare expected cents with actual conversion, and edge cases can be derived from numeric representation without using real compensation data.

A server-owned money value can centralize currency and minor-unit validation, but the client still needs clear feedback. Returning a generic failure after silently rounding a user value can be confusing even if the persisted integer is valid under the schema.

## Approver text preserves order but not independence

The form splits comma-separated approver text, trims each value, and removes empty entries. It does not deduplicate identifiers. That preserves the sequence supplied by the user, including repeated identities, which the current offer domain interprets as repeated approval positions.

A UI should explain whether the order is meaningful and whether duplicate people are allowed. If the product requires different people, validate that rule explicitly. If the same person can fulfill two roles, model those roles rather than assuming a repeated string communicates the distinction adequately.

A controlled form test should include leading commas, extra spaces, empty segments, and duplicate identifiers. It should assert the exact ordered array in the request. A visual list of names without checking the payload can miss normalization mistakes.

## Response status is not checked before rendering

The selected submit handler awaits fetch, parses JSON, casts it to Offer, and stores it. It does not check response.ok first. A server error object can therefore enter offer state, after which the JSX accesses offer.decisions.length and offer.approverIds.length.

A TypeScript assertion does not create those arrays. A controlled test returning an error envelope should establish the current behavior and the desired repair: show a stable error, retain form input, and avoid rendering approval progress from invalid data. A successful but malformed response should also be handled as a contract failure.

The component has no shown pending or error state around the request. Repeated submissions can occur through the form, and a rejected promise is not caught in the submit function. These are source facts that motivate bounded UI tests, not claims that a full browser incident was reproduced.

## Draft creation and submission are different commands

The component creates a Draft offer and displays status and approval progress. It does not expose the submit, decision, or transition endpoints in the selected UI. A user seeing a draft should not infer that approval began or that the offer was sent.

A proposed extended workflow can add explicit actions with current eligibility and error feedback. It should keep local status transitions separate from delivery evidence and candidate acceptance identity. The domain's Sent value alone does not prove an external message was delivered.

A useful interaction test follows draft creation, submit for approval, ordered decision, and send as separate operations. Each step should display its own accepted outcome and preserve the previous authoritative state on rejection. Do not collapse the whole lifecycle into one optimistic success message.

## Application identity is entered manually

The form accepts an application ID rather than selecting from an authorized application query. This can be a useful teaching interface, but it leaves relationship validation to the server contract. The draft route's selected path should be reviewed for application existence and organization binding rather than assuming a typed identifier guarantees them.

A proposed picker can reduce accidental mistakes but cannot replace server checks. A malicious or buggy client can still send another identifier. A route test should use a valid capability with a mismatched application organization to reach the object-binding boundary.

The course does not need real candidate identifiers for this exercise. Synthetic applications in Cedar and Birch make the intended scope easy to inspect and avoid exposing private recruiting data.

## A safer form state machine

A proposed state model distinguishes editing, submitting, created, rejected, and unknown outcome. Created includes a validated Offer response. Rejected includes a known server error category. Unknown outcome covers network or response-contract failure after a request may have reached the server.

If creation has no idempotency identity, automatic retry after an unknown outcome can create another offer. A durable command proposal can solve that separately. The UI should not hide the uncertainty by clearing the form and showing zero approval progress.

Retain the user's normalized draft and raw entry where useful, so errors can be corrected without retyping. If a later response arrives after a new draft begins, tie it to the original submission identity rather than overwriting the current editing context.

## Independent exercises

Exercise PC21-A: trace salary through all representations and propose an explicit fractional-input rule. Separate browser validity, transport conversion, schema validation, and domain positivity.

Exercise PC21-B: build approver-list and response-shape fixtures, including a duplicate identity and an HTTP error object. Specify the rendered recovery contract.

Exercise PC21-C: design the draft-to-approval UI as separate commands with application binding and unknown-outcome handling. State which delivery and candidate-acceptance claims require new evidence.
