# 07. Optimistic stage moves and repository contracts

Read [RecruitingService](../../apps/api/src/recruiting.ts), [moveApplication](../../packages/shared/src/pipeline.ts), and [InMemoryRecruitingRepository](../../packages/db/src/recruiting.ts). This chapter follows a stage move from read through domain proposal to version-checked save. It distinguishes computing a valid next value from successfully committing that value.

## Start with a read and a destination

RecruitingService.move first finds the application within the requested organization. If absent, it returns undefined. It then reads stages for the application's job and finds a stage with the requested destination identifier. If no destination is found, it returns undefined. Only then does it call the shared moveApplication function.

The shared function verifies that the destination's job matches the application's job and that the pipeline contains a stage with that identifier. It also rejects moving to the current stage. These guards protect the domain operation even if a different caller supplies the destination directly.

The selected function does not enforce a required reason, a terminal-stage lock, or a one-step-at-a-time progression. It trims the supplied reason and permits any different destination that satisfies the membership checks. If the product wants additional rules, state them as proposals and add counterexamples against the current contract.

## A pure proposal is not yet a saved transition

moveApplication returns a new application object with the destination stage and version incremented by one, plus a StageActivity record containing actor, from stage, to stage, trimmed reason, and supplied time. The original application object is spread into the new value rather than having its currentStageId assigned in place by this function.

That gives a useful pure-function test boundary. You can assert the returned version, stage, activity relationships, and unchanged input values without any repository. However, a successful pure call does not mean another request has not changed the stored application in the meantime. The repository is responsible for deciding whether the proposed version can be saved.

Use a starting application at version four in stage Screen. A proposed move to Interview returns version five and an activity from Screen to Interview. Keep the proposal and persisted record in separate worksheet columns. This prevents the common mistake of treating a computed version five as proof that version five became authoritative.

## The repository checks the predecessor version

saveTransition reads the current application from its map. It rejects if the record is missing or if current.version differs from proposed.version minus one. If the check passes, it replaces the stored application and appends the activity. In this in-memory method, no await occurs between the version check and the two mutations in the shown body.

A simple concurrency trace has two callers read version four. Both compute different version-five proposals. The first save sees current version four and succeeds. The second sees current version five, compares it with four, and throws a version conflict. Under this controlled sequence, one transition and one activity are stored.

This is optimistic concurrency for the selected in-memory implementation. Do not generalize its JavaScript execution ordering to a future database implementation. A database adapter must make its conditional update and activity persistence coherent, typically through an atomic condition and an appropriate transaction. Reading then updating in separate unprotected database statements would not preserve the same guarantee.

## Activity consistency deserves its own assertion

A test should verify that a rejected stale save does not append its activity. Checking only the final application stage can miss an incorrect audit trail containing both proposals. Likewise, checking only activity count can miss an activity with the wrong from-stage or actor identifier.

The selected repository takes both application and activity as parameters and does not rederive all activity fields. The service obtains them together from moveApplication, which supplies consistent relationships for that path. Another caller could pass inconsistent values unless additional validation exists. This is a contract boundary to document rather than a reason to assume arbitrary misuse happens in the current app.

A future repository contract could validate applicationId, organizationId, and transition fields before saving. Another design could accept a command and construct the activity inside one domain transaction. Compare the tradeoff: stronger local enforcement versus duplication of domain policy or less flexible persistence APIs.

## Retry is a business decision

After a version conflict, automatically recomputing and retrying the user's move may produce a different action than the user intended. Suppose one recruiter moves Screen to Interview while another intended to reject the candidate based on the Screen context. Retrying the second move from Interview changes the from-stage and may require renewed review.

A product can choose explicit conflict feedback with a refreshed application, a user-confirmed retry, or a narrowly defined automatic merge. The correct choice depends on the business meaning of stage movement. The code's version check detects contention; it does not itself define a safe retry policy.

The activity reason should explain the final accepted command context, not merely repeat text from a stale request without review. If a proposal includes automatic retries, specify which fields are stable, which are reread, how many attempts are allowed, and how the client learns the final version.

## Stage ordering is a different consistency problem

The in-memory stagesForJob returns a copied array sorted by position. RecruitingService.reorder reads the stages, computes a reordered set through a shared helper, and replaces the repository's stage array. This selected path is separate from application-version checking.

Do not assume the application version protects pipeline ordering. Concurrent reorder operations and stage moves may need their own contract. For the present chapter, the concrete claim is limited: move reads a pipeline and saves an application with its version check; reorder uses a different read-compute-replace path.

A deeper exercise can define whether a destination must still exist at save time and what happens when stages are removed or reordered during a move. That requires inspecting the relevant pipeline-editing rules and writing a controlled interleaving. It is not established by the pure moveApplication guard alone, which sees only the supplied pipeline snapshot.

## Distinguish organization and object assumptions

findApplication scopes the initial lookup by organization. The service then reads stages by the application's job identifier. The shared function checks destination job identity and membership in the supplied pipeline. These checks compose, but no single one should be described as a complete authorization system.

Actor identity is passed into the activity record. Whether that actor is allowed to perform the move depends on the route's capability and object policies. A direct service test can prove version and transition behavior for supplied values without proving that an unauthorized HTTP request cannot call it.

Your evidence packet should therefore have separate headings in its own worksheet for domain validity, repository contention, and request authorization. Combining them in one test can be useful for integration, but independent fixtures make failures easier to diagnose.

## Independent exercises

Exercise PC07-A: trace two version-four reads and two different version-five proposals. Predict the first and second save outcomes, final application, and activity collection. Include an assertion that would detect an audit append on failed save.

Exercise PC07-B: list the rules moveApplication enforces and three plausible rules it does not enforce in the selected source. Propose one independent domain extension and an unchanged-input rejection criterion.

Exercise PC07-C: design a user-confirmed retry flow after a version conflict. Separate application version, pipeline ordering, and request authorization, and state what a future database adapter must preserve atomically.
