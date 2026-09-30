# Review guide: controlled interleavings

This guide completes chapter thirty-four. The runner is a proposed-contract model, not an alternate implementation installed into Perch. Its value comes from precise schedules and independent expected outcomes. Read the answers only after writing your prediction sheet.

## PC34-A: reverse the winner

Let B's rejection commit first from version seven and round R2. The accepted offer is version eight, still round R2, with rejected status and exactly one decision: Ada rejecting. The audit contains one entry identifying B, R2, and version eight. The command map contains B's rejection fingerprint and that accepted outcome. A's stale approval then conflicts and leaves all three structures unchanged.

There should be no accepted audit entry for A. There may be separate attempted-command telemetry in a real design, but it must not masquerade as an accepted approval. A system whose final offer says rejected while its audit says both approval and rejection were accepted from the same predecessor has not satisfied the proposed contract.

An implementation that rejects every command would pass a poorly designed suite containing only stale and invalid requests. It fails this lab because the first valid decision must advance version and create exactly one accepted outcome. The subsequent Bo approval in the original schedule also demonstrates progress from a newly read valid snapshot. Protection must distinguish stale commands from valid next commands, not simply lock the offer forever.

The reversed schedule ends rejected, so Bo cannot continue approving under that same pending round. A new submission round would need the explicit resubmission contract. Do not transplant the original schedule's Bo step without reconsidering its status precondition. This is why the answer records the full snapshot: the same actor sequence has different meaning after a rejected first decision.

For an independent oracle, write the expected tuples directly rather than call the same propose function used by the implementation to generate expected values. Reusing the function can cause a shared defect to produce both actual and expected output. The model's snapshot equality check protects side effects, while literal decision expectations protect the domain result.

A high-quality extension compares both commit orders and then replays each winning command. Both winners should replay without new effects under their own fingerprints. Both losing commands should remain conflicts unless the user deliberately creates a new valid intent against a later eligible state. This symmetry checks that command identifiers themselves do not bias acceptance.

## PC34-B: replay after a version check

If version comparison moves before completed-command lookup, replaying A after its successful commit sees expected version seven against current eight and returns conflict. That is a semantic failure: the store already knows the original command's accepted outcome, but the changed ordering prevents recovery. The command did not become a new intent merely because the client lacked the response.

The expected failing assertion is the replay call and its returned accepted outcome. It should not add audit or command records. If the modified file fails to parse, imports the wrong module, or never reaches the commit method, the experiment has not demonstrated that the oracle detects the targeted behavior. Record baseline pass, runnable mutant, observed failing schedule, and restoration of the original model separately.

This exercise is proposed for a disposable copy. The documented twenty-four-assertion baseline was executed; the course does not claim the learner's replay-order mutant was run. Mutation evidence requires an actual run and a specific failure, not merely a plausible description. That distinction prevents test-quality claims from growing beyond the checks performed.

Completed-command lookup must still be authorized in a real service. A safe order can authenticate the principal, establish organization and offer scope, then perform scoped replay lookup before comparing the command's stale version. The model assumes a correctly scoped Store and therefore cannot detect cross-organization leakage. Moving lookup earlier than version comparison is not permission to move it earlier than authorization.

Use two organizations with colliding human-readable command labels in the integration fixture. A principal from Cedar must not recover Birch's decision outcome by supplying the same command string. Scope can be encoded in the ledger key or enforced through the repository interface, but the test should establish the resulting isolation. Avoid relying solely on globally random identifiers as an access-control policy.

A fingerprint mismatch should remain a distinct rejection after authorized lookup. Returning the old success for a changed approval value makes the client believe the changed intent was accepted. Updating the old record would erase the meaning of the original command. Neither is a valid recovery behavior. The user must create a new intent and satisfy current domain preconditions if they truly want a different decision.

## PC34-C: the smallest real adapter proof

Create one synthetic offer, one accepted-audit table or equivalent store, and one completed-command store using the intended real database adapter. Execute a decision through the proposed transaction-scoped service. Inject failure after the offer write but before the audit and outcome writes. A fresh read should show the original offer and no accepted audit or completed outcome. Repeat the failure after the audit write to prove that later rollback covers the earlier effects.

Then execute the valid command without injection. Read through a fresh transaction and assert version, round, exact ordered decisions, one audit, and one outcome. Replay the same command and assert no additional effects. This happy path matters because a transaction implementation that always aborts can appear safe under rollback-only tests.

To expose a transaction-client escape, replace one repository dependency in a disposable test arrangement with an implementation that uses the global client instead of the provided transaction client. The rollback assertion should detect the surviving escaped effect. A mock verifying only that a transaction callback was invoked is insufficient: the callback can still call dependencies that bypass it.

The exact way to force failure and inspect committed state depends on the chosen database and adapter. This course does not prescribe unverified database syntax or claim a real adapter was run. The implementation review should name the actual client instance received by each helper and the real constraint or transaction mechanism enforcing atomicity. Preserve synthetic test data isolation and avoid touching application records.

For stale round, arrange a valid current round with an old command carrying a prior round identity. If versions are globally monotonic, both comparisons may fail together. To demonstrate round validation independently at a lower boundary, use a controlled repository fixture or malformed proposal case where numerical version alone would pass. Explain why that adversarial fixture does not recommend resetting production versions.

The educational runner cannot establish durable commit, crash recovery, cross-process atomicity, provider behavior, or HTTP error mapping. It establishes the proposed state transition under synchronous in-memory execution. The real adapter test adds database atomicity evidence; a service test adds dependency propagation and authorization; a route test adds request and response behavior. Keep these contributions separate in the final packet.

## Review rubric and evidence ledger

Award ten points for exact schedule predictions, ten for complete unchanged-state checks, ten for replay and fingerprint reasoning, ten for scope and authorization design, and ten for the adapter experiment. A passing submission earns thirty-five of fifty and contains no unsupported claim that the Python model tested the application repository. A distinction submission earns forty-five and supplies an independent counterexample to a plausible incomplete repair.

Record the executed baseline command, assertion count, and model path. Record proposed mutation and integration work in a separate column or paragraph. Include a short statement of what would change your conclusion: for example, discovery that the real adapter already supplies a different atomic command ledger would require tracing that implementation rather than installing a redundant one.

Do not use the score as a substitute for reviewing the actual contract. A learner can collect many points for articulate prose while still missing the crucial distinction between replay and new intent. Ask them to explain one concrete lost-response trace aloud using only synthetic identities and versions. If the explanation changes halfway through, revisit the state diagram before adding more code.

The completed exercise should leave the learner with a small transferable technique: define the accepted state, control the schedule, compare the whole state after rejection, and name the evidence boundary. In Perch, that technique exposes the difference between pure approval validation and atomic persistence. In another project, the same reasoning may protect a different invariant, but the concrete identities and side effects must be re-established from that project's source.
