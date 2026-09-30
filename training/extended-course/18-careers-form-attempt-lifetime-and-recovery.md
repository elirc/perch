# 18. Careers form attempt lifetime and recovery

Read [CareersPage](../../apps/web/src/CareersPage.tsx), [careers transport helpers](../../apps/web/src/careers.ts), and [CareersService](../../apps/api/src/careers.ts). The first course chapters explained server promise identity. This module follows the client identity that feeds it and asks when a user action should reuse or replace an attempt.

## The key belongs to the mounted component

CareersPage initializes a submissionKey ref with a generated UUID and sends its current value on every application submission from that component instance. The selected code does not rotate the ref after success, after input changes, or when choosing another job. A new mounted instance can receive a new key, but ordinary state changes do not create one through the shown logic.

The server scopes its key by organization and job as well as the client key. Therefore selecting a different job can create a distinct server attempt even with the same component key. Returning to the original job reuses that original composite identity while the service retains its entry.

This creates a concrete changed-payload scenario. Apply to job J with one email, then alter the form and submit again to J without remounting. The server can replay the earlier promise rather than process the new payload. That may be correct retry behavior if the user intended the same application, but confusing if the user intended a new application. The UI needs an explicit attempt lifecycle.

## A retry and a new submission are different intents

A retry should normally retain the command identity when the outcome is unknown, so the server can recognize the same operation. A deliberate new submission should obtain a new identity after the user understands it creates another operation. Rotating the key on every click defeats retry deduplication; never rotating it can replay stale outcomes after meaningful edits.

A proposed form state can bind key, selected job, normalized payload fingerprint, and outcome. When the payload changes after an attempt began, the UI can ask for a new attempt or preserve the original pending attempt and disable conflicting edits. The choice should match the server's payload-mismatch contract, which the current service does not implement.

A test should distinguish three cases: repeat click while pending, retry after a network failure with unchanged payload, and changed payload after known success. Each has a different expected key behavior. A single test that counts submissions cannot establish all three intents.

## Mutation identity includes the selected job closure

The mutation function calls submitApplication using jobId from component state and the supplied input. The submitted form contains the key but not the job identity as a separate immutable mutation variable. A controlled UI test should establish which selected job is used when a mutation begins and what happens if selection changes while it is pending.

A proposed design can include jobId in the mutation variables so the operation carries an explicit identity independent of later UI selection. Success messages can then name the job associated with that result rather than whichever job is currently selected. This is a clarity and race-resistance improvement, not a claim that React always uses a wrong closure.

The test must control the actual component and query library behavior. A pure server model cannot prove which closure a mounted component uses or how mutation state persists across selection changes.

## Success state can outlive the selected form context

The page displays apply.data when present and apply.error when the mutation reports error. The selected Apply buttons change jobId but do not explicitly reset mutation state. A previous successful message can therefore remain associated with the component while the user selects another job, depending on the library's mutation state behavior.

A controlled component test should submit for J1, observe success, select J2, and inspect the visible message and form. The desired contract should state whether prior success remains as a history notice, is cleared, or is labeled with J1. An unlabeled success next to a new form can imply more than actually happened.

Do not infer the full result from source alone when library defaults matter. Record the source mechanism and execute a bounded UI test if implementing the repair. The course's source-bound pure runners do not mount this component.

## The transport helper loses detailed server errors

submitApplication checks response.ok and throws a generic could-not-submit message for every non-success response. It does not parse the API's validation issues or distinguish closed job, malformed input, and unexpected server failure in that branch. Successful responses are parsed and asserted to a TypeScript response shape without runtime validation.

A proposed transport result can preserve status and a sanitized error category while retaining a user-friendly message. It should distinguish known rejection from unknown outcome caused by network failure or unreadable success data. A client retry policy depends on that distinction.

For example, a 400 schema rejection generally indicates no valid service command was accepted on the selected route, while a connection loss after sending the request does not establish whether the service completed. The exact server and network behavior still needs an integration fixture; the UI should not label every thrown Error as equivalent business failure.

## Receipt queued is not receipt delivered

The displayed success text says the receipt is queued. The server result is produced after recordOutbound completes in the selected service. That supports a local outbound-recording statement, not proof that an email reached the applicant. The earlier workflow chapter separated those boundaries.

A future delivery status should have a distinct identifier and lifecycle, including retry and permanent failure where required. The application success should not be rolled back in the UI merely because a later notification delivery fails unless the product explicitly defines that coupling.

A useful accessibility test verifies that the status announcement is concise, associated with the correct job, and not repeatedly announced on unrelated rerenders. That requires browser or component evidence; the presence of role=status is a source fact rather than a complete accessibility audit.

## Recovery after fulfilled absence

If the server returns a missing-result outcome for a closed job, the service retains the fulfilled undefined attempt in memory. The transport turns the route's non-success response into a generic error. Reopening the job and retrying with the same component key can therefore replay the earlier absence on the same service instance.

A proposed contract should decide whether business absence is cacheable, whether it expires, and whether the client should create a new attempt after a known eligibility change. Simply telling the user to retry without defining identity can preserve the stale outcome.

Use a controlled service instance and a mounted form fixture together only after each boundary has its own tests. The Python model already illustrates retained absence, while this chapter supplies the client key lifetime that makes the scenario meaningful.

## Independent exercises

Exercise PC18-A: draw key lifetimes for pending retry, network-unknown retry, changed payload, and switching away from and back to a job. State the server composite identity in each case.

Exercise PC18-B: design mutation variables and result presentation that remain tied to the submitted job. Include a late J1 result after the user selects J2.

Exercise PC18-C: define recoverable error categories and a receipt-status message contract. Address retained absence after reopening without claiming a generic thrown Error proves the application was not created.
