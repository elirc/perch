# ADR-0007: Resolve mentions to identities at write time

## Status
Accepted

## Decision
Parse plain-text handles at the boundary, resolve them against the organization directory, and persist stable user IDs with the comment. In the same repository operation, append one notification intent per distinct recipient.

This separates fallible text interpretation from durable identity. A later handle rename changes future resolution without corrupting historical attribution.
