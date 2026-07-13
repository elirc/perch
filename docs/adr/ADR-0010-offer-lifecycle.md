# ADR-0010: Explicit offer lifecycle and approval chain

## Status
Accepted

## Decision
Offers move through named states. Pure transition functions reject illegal edges; API policies separately authorize the actor. Ordered approvers append immutable decisions, and a rejection returns the offer to an explicit revision path.

Sending records delivery intent only after every approval. Candidate acceptance or decline is legal only after send.
