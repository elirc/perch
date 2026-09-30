# Boundary lessons: Draft reconciliation and bounded read retries

## A draft is not the latest server object

Read CareersPage and its submit path in careers.ts. Identify where fields live before submit, what pending means, and what success data is displayed. Then inspect a candidate-edit surface or propose one as a practice story. Distinguish the last confirmed server object, the user's local draft, and the newest server object received during editing.

If a new query result simply replaces the draft, a background refresh can erase unsaved typing. If refreshes are ignored forever, the editor can preserve obsolete information. A three-way comparison uses the original baseline to distinguish locally changed fields from server-only changes. It does not automatically resolve simultaneous conflicting edits; that is a product decision.

## Equality is part of the contract

The draft lab uses a fixed set of primitive string fields. Object identity or JSON serialization is not a general equality definition for nested forms, dates, or ordered arrays. Explain how whitespace normalization can turn an apparent conflict into agreement, and decide whether normalization belongs before or after showing the user a conflict.

When both sides changed a field to the same new value, there is no conflict under the lab's policy. When they changed it differently, retain the local value and report the field. Never hide a conflict merely because a full-object save would be simpler to implement.

## Retries amplify whatever the request does

Compare listPublicJobs and submitApplication. The former reads data; the latter can create an application and queue a receipt. A network failure can mean no request reached the server, or that the response was lost after a write. A generic fetch retry wrapper cannot infer which happened.

The read-retry lab deliberately permits only GET/HEAD and a small transient-status set. Its bounded deterministic delays are an exercise policy, not a recommendation to omit jitter or server guidance in a real multi-client system. The actual submission has an idempotency key; read its lifetime and compare “retry the same attempt” with “start a new application.”

## Recovery is a user interaction

Write separate messages for invalid field data, lost connection, stale server version, and an uncertain submission outcome. Each should preserve the draft and offer an appropriate next action. A single “try again” button can be misleading when the action may already have completed. Track what the server has acknowledged rather than inferring success from the disappearance of a spinner.

## Make the boundary visible

For each source trace, record the caller, input representation, validation, state owner, returned value, and visible user consequence. Put a question mark beside every arrow you inferred rather than located. Resolve one question by reading its caller and one by proposing a focused test. A diagram full of accurate filenames can still miss an unhandled outcome.

End with three sentences: the invariant, the failure that would violate it, and the smallest observation that would detect the violation. Use [the source map](README.md) to keep this exercise attached to the actual repository.
