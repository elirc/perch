# 14. Offer rounds, ordered decisions, and lost updates

Read [offer functions](../../packages/shared/src/offers.ts), [the offer repository](../../packages/db/src/offers.ts), and offer routes in [app.ts](../../apps/api/src/app.ts). The offer model combines a lifecycle with an ordered approval sequence. It is easy to understand one function at a time and still miss how resubmission or concurrent saves affect the overall evidence.

## Drafting establishes a small set of invariants

draftOffer requires positive salaryCents and at least one approver identifier. It creates a Draft with an empty decision list and equal createdAt and updatedAt values supplied by the caller. The selected function does not deduplicate approvers, normalize currency, or verify that the application and approvers belong to the organization.

The HTTP schema adds an integer and positive constraint for salary, a three-character currency length, and nonempty approver strings. Those are entry-point checks, not proofs of relationship validity. A direct pure-function call can supply values outside the schema's accepted set, so a test should state which boundary it uses.

Salary is represented in cents, which avoids some display-decimal ambiguity but does not by itself define every currency's minor-unit rules or conversion policy. This course uses synthetic USD examples and does not infer a universal compensation model from the field name. A proposed multi-currency contract would need explicit units and validation.

## Submission starts a current approval round

submitOffer accepts Draft or Rejected and returns PendingApproval with decisions reset to an empty array. Other statuses reject. Resubmitting a rejected offer therefore begins a fresh current round under the selected representation.

The old immutable object can still contain the rejected round if a caller retains it, but the repository stores only the latest Offer value by identifier. Saving the resubmitted object replaces the current stored decision list. Do not describe the repository as preserving an immutable historical log of all rounds merely because each pure function returns a new object.

A proposal requiring full approval history should introduce round identity or append-only events. It should preserve the rejected decision and the reason for revision while allowing a new round to start cleanly. That is a richer persistence contract than retaining an array on the current offer.

## The next approver is selected by decision count

decideOffer first requires PendingApproval. It then reads approverIds at the index equal to decisions.length and requires that identity to match the supplied approver. This makes order explicit: the first decision belongs to the first approver, the second to the second, and so on.

A positive decision keeps the offer pending until the number of decisions equals the number of approvers. The final positive decision produces Approved. A rejection produces Rejected immediately, regardless of remaining approvers. The decision record retains the supplied reason and time; the pure function does not trim the reason itself, though the route schema does.

Use Manager followed by Finance as the first fixture. Finance acting before Manager rejects. Manager approval leaves the offer pending. Finance approval then completes approval. The actual-source query/offer lab executes this sequence and verifies the final lifecycle boundary.

## Duplicate approvers have a concrete consequence

Because draftOffer does not deduplicate approverIds, a sequence containing Manager twice can require two sequential decisions by the same identity. Whether that is legitimate delegation or an invalid approval chain is a product question. The selected code treats it as two positions, not one unique person.

A proposal should decide whether approvals represent ordered roles, named people, or both. If one person can occupy several roles, deduplicating by user identifier may remove a required approval position. If the requirement is independent people, allowing duplicate identities defeats that intent. Write the business meaning before choosing a Set-based normalization.

A good test includes two distinct approvers and a repeated approver list. It should assert the chosen contract at drafting time rather than waiting until an operator is confused by approval progress. Relationship validation should also confirm that intended approvers can actually authenticate and hold the needed capability under the route policy.

## Sending and accepting are separate edges

transitionOffer permits Approved to Sent, then Sent to Accepted or Declined. It does not permit direct Approved to Accepted. The source-bound lab executes that rejection and the valid send-then-accept sequence.

The status Sent is a local lifecycle value in this function. No email delivery or external signature service is called by transitionOffer. A route that saves Sent establishes a local state change, not proof that a candidate received an offer document. A future delivery integration should define its own acceptance and completion evidence.

The selected API authorizes these transitions through candidate-management capability. It does not show a candidate-authenticated acceptance endpoint in this path. Avoid presenting the current Accepted transition as proof that the real candidate personally accepted. The actor and evidence model would need to be extended for that product claim.

## Pure immutability does not prevent lost updates

The offer repository's save method simply replaces the Map entry by offer.id. It has no expected-version condition like the application transition repository. Two callers can read the same pending offer, compute different next values, and save them in sequence, with the later save replacing the earlier result.

A controlled scenario can have the expected approver compute approval in one request and rejection in another from the same snapshot. Both pure decisions are valid for that input. Without a version or command-identity check at save, the final repository value follows save order rather than a conflict protocol.

This is a source-derived concurrency risk, not an executed race in the current lab. The lab tests pure offer functions; a repository interleaving test would need to coordinate reads and saves. Keep that evidence boundary explicit while using the scenario to design a stronger contract.

## An approval event needs durable identity

A proposed decision command can include offer version, round ID, approver position, and command identity. The save can atomically verify those fields, append the decision event, and update the current offer. A repeated command should replay or reject according to an explicit policy, while a conflicting decision should not silently overwrite accepted evidence.

A round ID helps distinguish a delayed decision from a previous rejected round. Without it, an old request arriving after resubmission may appear to be the next decision in the new round if identities align. A test should include a late old-round approval after the new round begins.

The client should receive enough conflict information to refresh and explain what changed, without revealing unrelated offer data. Do not automatically retry a conflicting approval as though it were a harmless technical operation; the approver may need to reconsider revised compensation.

## Independent exercises

Exercise PC14-A: trace two approvers through approval, rejection, and resubmission. Explain which historical evidence remains in the current repository and which would require a proposed round log.

Exercise PC14-B: define the meaning of duplicate approver identities and design a drafting rule consistent with that meaning. Separate local Sent status from delivery and candidate acceptance evidence.

Exercise PC14-C: construct two decisions from one pending snapshot and a late prior-round decision. Propose an atomic version-and-round save contract and a user-visible conflict response.
