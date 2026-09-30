"""Educational concurrency model; does not import or execute Perch code."""
from dataclasses import dataclass, replace
from copy import deepcopy
import json

@dataclass(frozen=True)
class Offer:
    version: int
    round_id: str
    status: str
    approvers: tuple[str, ...]
    decisions: tuple[tuple[str, bool], ...] = ()

class Rejected(Exception):
    pass


def propose(snapshot, actor, approved):
    if snapshot.status != "pending":
        raise Rejected("not pending")
    if snapshot.approvers[len(snapshot.decisions)] != actor:
        raise Rejected("wrong approver")
    decisions = snapshot.decisions + ((actor, approved),)
    status = "rejected" if not approved else (
        "approved" if len(decisions) == len(snapshot.approvers) else "pending"
    )
    return replace(snapshot, decisions=decisions, status=status)


class Store:
    def __init__(self, offer):
        self.offer = offer
        self.audit = []
        self.commands = {}

    def snapshot(self):
        return deepcopy((self.offer, self.audit, self.commands))

    def commit(self, expected, command_id, fingerprint, proposed, fail=False):
        if command_id in self.commands:
            old_fingerprint, outcome = self.commands[command_id]
            if old_fingerprint != fingerprint:
                raise Rejected("intent mismatch")
            return outcome
        if (self.offer.version, self.offer.round_id) != (expected.version, expected.round_id):
            raise Rejected("conflict")
        if proposed.round_id != expected.round_id:
            raise Rejected("proposal round mismatch")
        accepted = replace(proposed, version=expected.version + 1)
        staged_audit = self.audit + [(command_id, accepted.round_id, accepted.version)]
        staged_commands = {**self.commands, command_id: (fingerprint, accepted)}
        if fail:
            raise Rejected("injected before atomic assignment")
        self.offer, self.audit, self.commands = accepted, staged_audit, staged_commands
        return accepted


def main():
    assertions = 0
    def check(condition):
        nonlocal assertions
        assertions += 1
        assert condition
    def rejected(action, message):
        try:
            action()
        except Rejected as exc:
            check(str(exc) == message)
        else:
            raise AssertionError("expected rejection")

    initial = Offer(7, "R2", "pending", ("ada", "bo"))
    approve = propose(initial, "ada", True)
    reject = propose(initial, "ada", False)
    check(initial.decisions == ())
    check(approve.status == "pending")
    check(reject.status == "rejected")
    blind = approve
    blind = reject
    check(blind.decisions == (("ada", False),))
    store = Store(initial)
    a = store.commit(initial, "A", ("ada", True, "R2"), approve)
    check(a.version == 8)
    check(len(store.audit) == 1)
    before = store.snapshot()
    rejected(lambda: store.commit(initial, "B", ("ada", False, "R2"), reject), "conflict")
    check(store.snapshot() == before)
    replay = store.commit(initial, "A", ("ada", True, "R2"), approve)
    check(replay == a)
    check(store.snapshot() == before)
    rejected(lambda: store.commit(initial, "A", ("ada", False, "R2"), reject), "intent mismatch")
    check(store.snapshot() == before)
    b_proposal = propose(store.offer, "bo", True)
    b = store.commit(store.offer, "B", ("bo", True, "R2"), b_proposal)
    check(b.status == "approved")
    check(b.version == 9)
    check(len(store.audit) == 2)
    check(b.decisions == (("ada", True), ("bo", True)))
    failure_store = Store(initial)
    failure_before = failure_store.snapshot()
    rejected(lambda: failure_store.commit(initial, "A", ("ada", True, "R2"), approve, fail=True), "injected before atomic assignment")
    check(failure_store.snapshot() == failure_before)
    accepted = failure_store.commit(initial, "A", ("ada", True, "R2"), approve)
    check(accepted.version == 8)
    check(len(failure_store.commands) == 1)
    new_round = Store(Offer(7, "R3", "pending", ("ada", "bo")))
    round_before = new_round.snapshot()
    rejected(lambda: new_round.commit(initial, "A", ("ada", True, "R2"), approve), "conflict")
    check(new_round.snapshot() == round_before)
    wrong_round = replace(approve, round_id="R9")
    pristine = Store(initial)
    rejected(lambda: pristine.commit(initial, "A", ("ada", True, "R2"), wrong_round), "proposal round mismatch")
    check(pristine.snapshot() == Store(initial).snapshot())
    print(json.dumps({"kind": "educational_model_not_application_execution", "assertions": assertions, "result": "passed"}))

if __name__ == "__main__":
    main()
