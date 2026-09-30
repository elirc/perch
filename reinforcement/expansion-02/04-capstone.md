# A bounded application change

## Story: keep the application draft during recoverable failures

Define the behavior when the careers form loses connectivity, receives a validation rejection, or cannot determine whether submission completed. Preserve name, email, selected job, and resume text until an explicit successful transition or user discard. Inspect the real submission key's lifetime before changing it.

For an editable candidate form, add a comparison against the last acknowledged baseline. Reconcile server-only changes and surface conflicting fields without discarding the local value. The teaching model's three fields are not a replacement for the real domain schema; specify how optional fields and nested values are handled.

Acceptance: server-only name refresh keeps a locally edited note; a conflicting note displays both values or an explicit review affordance; same-value edits do not conflict; a temporary read failure uses a bounded retry; a submission timeout retains the draft and offers reconciliation rather than automatically creating a new attempt.

Exclude redesigning authentication and changing the data-persistence backend. Verify behavior with controlled promises and at least one component assertion on visible inputs. Record the backend integration still required for uncertain submission recovery.

## Delivery contract

Produce a one-page proposal, an acceptance table, a focused practice diff, and a verification note. If the relevant code already behaves correctly, deliver the missing regression or characterization evidence instead of rewriting it. If setup is blocked, deliver the proposed diff and precise reproduction plan with runtime status pending; do not mark the capstone implemented.

Before accepting an agent's patch, explain the smallest failing example yourself. Limit its allowed files, name an excluded adjacent feature, and ask it to list assumptions. Review the whole diff, including removed assertions and changed defaults. Your final explanation must distinguish the application's existing guarantees from the new teaching model's choices.

Completion requires a before/after example visible at the right boundary, one unrelated behavior preserved, and one limitation stated plainly. “All tests pass” is not sufficient if the relevant case was never in the suite. End with a 90-second explanation aimed at a teammate who did not see these exercises.
