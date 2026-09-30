# 34. Controlled offer interleavings and atomic oracles

This final practical chapter turns the offer concurrency proposal into an executable educational model. It does not modify or import the application. The purpose is to practice constructing a schedule whose expected result is independently understandable, then distinguish that model result from the real repository guarantee that remains to be implemented and tested.

The earlier offer chapter established the source boundary: pure decision construction checks the supplied snapshot, while the selected offer repository saves by replacement without a version comparison. This lab asks a different question: what must a proposed atomic save preserve when two valid proposals were built from the same old snapshot? The answer includes accepted history and command outcomes, not just the last status.

Read [the offer domain](../../packages/shared/src/offers.ts) and [the repository](../../packages/db/src/offers.ts). The learning runner is [offer_interleaving_model.py](labs/offer_interleaving_model.py). It uses Python's standard library and synthetic identities. It writes no application data and contacts no service. Its lowercase status labels are deliberately simplified model values, not the TypeScript application's enum spelling.

## Learning contract and prerequisites

You should already be able to trace ordered approval, rejection, resubmission, and blind replacement. You also need the distinction between retrying an intent and creating a new decision. If either is unclear, revisit chapters fourteen and twenty-seven before running this model. The new skill here is designing an oracle that catches plausible but incomplete concurrency repairs.

The model deliberately omits transport, authentication, database transactions, and a browser. Its Store method executes synchronously. That lets the exercise name an intended indivisible state transition without pretending that Python assignment establishes a database isolation level. A future adapter test must reproduce the contract against actual persistence and competing transactions.

A successful submission predicts each schedule, runs the bounded model, identifies one unsupported guarantee, and designs a semantic mutant that would be caught by a specific assertion. Passing the runner alone is insufficient. The learner must explain why the oracle compares the complete accepted state and why an old command replay is checked before rejecting a stale expected version.

## The four pieces of state

An offer snapshot contains version, round identity, status, ordered approvers, and decisions. The store also holds an accepted audit list and a completed-command map. Together these form the state compared after rejection. A rejected command must leave all three unchanged under this model's contract.

Version represents accepted modifications to the offer. Round identity represents the approval cycle whose compensation and approver meaning the decision concerns. Command identity represents a particular submitted decision intent. These are distinct. A new command can target an old version, a repeated command can carry the same old expected version, and a new round can exist even when a deliberately adversarial fixture reuses a numerical version.

The command fingerprint in this small model is a tuple containing actor, decision, and round. It is not a production canonicalization algorithm. A real protocol would define which normalized fields determine decision meaning, including any relevant offer terms or expected identity. The tuple is enough to demonstrate that a repeated command identifier with changed meaning must not silently return success.

The accepted audit records command, round, and resulting version. This is intentionally minimal synthetic evidence. It contains no email, salary, feedback text, or real person identity. The exercise does not claim that this tuple is a complete business audit schema; it establishes that accepted history must remain consistent with accepted state.

## Schedule one: two individually valid proposals

Start at version seven, round R2, pending status, approvers Ada then Bo, and no decisions. Two callers read that same snapshot. Caller A proposes Ada approving. Caller B proposes Ada rejecting. Both proposals are locally valid: each sees Ada as the next approver and pending as the status.

The model first demonstrates blind replacement by assigning A's proposal and then B's proposal to one variable. The final value contains only Ada's rejection. That result is not a simulation of concurrent database execution; it is a minimal representation of the information lost when accepted proposals replace one another without a precondition. It makes the lost-update mechanism visible without timing noise.

Now apply the guarded store. A commits against version seven and R2, producing version eight and one audit entry. B still expects seven and R2. Its commit rejects as conflict before changing the offer, audit, or command map. The important oracle is the entire store snapshot after A, not merely the version number. A repair that returns conflict after appending B to the audit would fail this oracle.

Reverse the order as an independent extension. B should become the accepted rejection, and A should conflict. There is no universal rule that approval wins over rejection in this proposed storage contract. The order of accepted atomic commits determines the winner. If the product wants a different policy, such as rejection precedence, that is an explicit domain requirement with a different oracle.

## Schedule two: response loss and replay

After A commits, imagine its response is lost. The client retries command A with the same fingerprint and the same expected version seven. A naive implementation that checks current version first would report conflict because the store is now at eight. That loses useful knowledge: the system already knows this exact command succeeded.

The model checks the completed-command map first. The matching command and fingerprint return the recorded outcome without adding another audit entry or incrementing version. This is outcome recovery, not a second approval. The unchanged-state assertion proves that replay has no additional accepted effect in the model.

The ordering has a security and design implication in a real system: outcome lookup must still be scoped and authorized. Checking the ledger first does not mean returning another organization's result before authentication. This teaching method assumes a correctly scoped store and intentionally does not model authorization. The future service contract must place that boundary outside or within lookup explicitly.

Now retry command A with rejection instead of approval. The identity matches but the fingerprint differs. The model returns intent mismatch and preserves state. It does not overwrite the stored fingerprint or pretend the old approval answers the new question. A client that wants to submit a different decision must create a new intent and satisfy the current offer preconditions.

## Schedule three: a legitimate next approver

After Ada's accepted approval at version eight, read the current snapshot and let Bo approve. This is a new command built from the accepted state. It appends Bo's decision, changes status to approved, advances version to nine, and adds one accepted audit entry.

The final decisions should be Ada then Bo. Their order matters because the domain rule is sequential. Merely asserting that there are two decisions can miss duplicated Ada entries or reversed identities. The runner therefore checks exact decision contents as well as status, version, and audit size.

This schedule distinguishes concurrency protection from permanent locking. A correct version guard rejects stale proposals but permits a new proposal built from the current state. A test suite containing only conflict cases can accidentally reward an implementation that rejects every command. Always include progress after a successful conflict boundary.

A further proposed fixture should test a command from Bo built before Ada's approval. The pure proposal function should reject because Bo is not yet expected. That is a domain precondition failure, not a persistence conflict. Keeping those categories separate makes feedback actionable and avoids reporting every invalid decision as a concurrency problem.

## Schedule four: failure before acceptance

The model builds the prospective offer, audit list, and command map in local values. An injected failure occurs before the tuple assignment that installs them. The full store snapshot remains equal to its pre-command state. A later retry can then accept A once and create one ledger entry.

This models a desired atomic boundary; it does not implement durable rollback. The distinction is essential. A real adapter might write the offer, then audit, then command outcome through three independent calls. Reproducing the same Python test against a fake that always succeeds would not show whether the database rolls them back together.

The integration design should inject failure after each write inside the proposed database transaction, then inspect all tables through a fresh transaction or connection according to the test environment. It should also verify that every repository uses the transaction-scoped client. A helper that escapes to a global client can leave an audit or outcome behind even when the main transaction rolls back.

The oracle should compare business state, accepted audit, and completed-command records. Attempt telemetry may legitimately record that a failed attempt occurred, but it must be a separate category with explicit semantics. Do not demand that every operational log disappear on rejection; demand that no accepted effect is falsely recorded.

## Schedule five: stale round with a matching number

The adversarial fixture creates a new store at numerical version seven but round R3. It then tries to commit the old R2 proposal. The combined expected version and round comparison rejects it. This fixture deliberately avoids letting version alone save the implementation, so it tests the meaning of round identity independently.

In a production design with globally monotonic versions, a new round would normally also advance version. That convention is useful but does not make explicit round identity meaningless. Round identity ties decisions and audit to the approved terms and prevents accidental association when importing, rebuilding, or otherwise transforming records under a documented protocol.

The test is not a proposal to reset production versions. It is an adversarial model input that distinguishes two checks. State that clearly in your answer. Otherwise a reader might mistake a test construction for recommended storage behavior.

The model also rejects a proposal whose own round differs from the expected snapshot. This catches a malformed internal proposal even when the store matches the expected version and round. A real repository may trust domain construction more strongly, but then that trust boundary should be explicit and enforced by inaccessible constructors or service discipline, not merely assumed.

## Running and interpreting the model

From the course directory, run the following command. It does not install packages or start the application.

```powershell
python labs/offer_interleaving_model.py
```

The result identifies itself as an educational model rather than application execution and reports twenty-four assertions. That count is useful bookkeeping, not a measure of production readiness. Several assertions inspect one schedule at different boundaries, while major concerns such as database isolation and authenticated outcome lookup remain untested.

If the model fails, inspect the exact schedule before changing code. A mismatch can reveal an incorrect prediction, a broken model, or an intended contract change. Do not update expected values merely to restore green output. Write which invariant changed and why the new expectation follows from the proposed business rule.

The runner uses no real concurrency because deterministic interleavings are enough to expose this contract. A future integration suite still needs real competing transactions to establish atomic compare-and-save. Random sleeps are a poor substitute for controlled barriers: they can make a race rare without proving it impossible.

## Independent exercises

Exercise PC34-A: reverse the first accepted decision, then write the complete expected offer, audit, and command map after the losing proposal. Explain why an implementation that rejects every command would still fail the overall lab.

Exercise PC34-B: move command replay lookup after the version guard in a disposable copy. Predict the failing behavior before running it, and distinguish a loaded semantic failure from a syntax or import failure. Design the authorization boundary that the model deliberately omits.

Exercise PC34-C: define the smallest real adapter test for atomic offer, audit, and command-outcome persistence. Include a transaction-client escape and a stale-round fixture, and identify what the educational runner cannot establish about either.

The separate answers are in [the concurrency review](solutions-controlled-interleavings.md). Keep your prediction sheet with the runner output so a reviewer can distinguish independently expected results from values copied after execution.
