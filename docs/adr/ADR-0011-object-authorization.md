# ADR-0011: Assignment-aware object authorization

## Status
Accepted

## Decision
Organization capability checks are necessary but insufficient for interviewer reads. Candidate and application policies also require a stored panel assignment that connects the authenticated user to the requested object.

Collections are scoped before serialization; details and subresources return not found when outside scope. Policies consume trusted repository records, never client-provided ownership claims.
