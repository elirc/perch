# Explicit state machines

Boolean flags permit impossible combinations. A named state plus a transition table makes legal history enumerable and testable. Keep “may this actor request the command?” separate from “is this command legal for the current state?” so authorization changes cannot accidentally broaden lifecycle rules.
