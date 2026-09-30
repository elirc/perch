# 25. Interview workspace time and private feedback

Read [InterviewWorkspace](../../apps/web/src/InterviewWorkspace.tsx), [interview transport helpers](../../apps/web/src/interviews.ts), and [InterviewService](../../apps/api/src/interviews.ts). The backend chapter established panel and scorecard rules. This module follows scheduling and feedback through the browser, where time conversion, fixed values, and missing outcome feedback can change the user's understanding.

## Local input becomes an ISO instant

The form uses datetime-local input, converts its string through new Date, and calls toISOString before sending scheduledAt. This interprets the entered local date and time through the browser's environment and emits a UTC representation. The server schema requires a datetime string, but it does not know the user's intended timezone merely from the original local input that was not sent.

A controlled test should set an explicit timezone or use a browser environment with known settings, enter a local time, and assert the emitted instant. Include a daylight-saving boundary only if the test environment and expected interpretation are deliberately controlled. Do not assume the same local text means the same instant for every recruiter.

A proposed scheduling contract can include an explicit timezone selection and display a confirmation in both local and candidate-relevant terms. The domain model currently stores scheduledAt as a string without a separate timezone field. Adding one is a product and persistence change, not a formatting-only fix.

## Invalid conversion can fail before the mutation

The submit handler constructs new Date from the form value and immediately calls toISOString. Invalid date input can throw before create.mutate is invoked. Ordinary browser validity may prevent many such submissions, but a controlled direct handler or malformed environment can still expose the boundary.

A test should distinguish local conversion failure from server rejection and network failure. A proposed form should catch and display a field-level time error without losing other values. The transport helper's generic scheduling error cannot handle a failure that occurs before it is called.

The duration input has a minimum of fifteen and a default of forty-five, while the route schema also caps at four hundred eighty and requires an integer. The selected UI does not show that same maximum. As with compensation and candidate forms, client convenience constraints and server acceptance rules should be compared explicitly.

## Panel text becomes an identity list

The form splits comma-separated panel IDs, trims, and removes empty values. The pure domain function later deduplicates them. The UI does not verify organization membership or display resolved names in the selected component.

A proposed panel picker can reduce mistakes and explain who will receive visibility through interview assignment. Because object policies use panel membership to grant candidate and application access to interviewers, selecting a panel is also an authorization-relevant act. It is not merely a display preference.

Server validation must therefore remain authoritative even with a picker. A fixture should include a user from another organization, an unknown user, and a duplicate user. Decide which conditions reject and which normalize, then verify that no unintended visibility relationship is created.

## Application identity is a manually entered scope

The component stores applicationId from an input and enables the interview query when it is truthy. Schedule uses that current value in the URL, while stageId is another manually entered field. The backend scheduling path should establish their relationship under the proposed domain contract from chapter eleven.

A controlled test can switch application IDs while a scheduling request is pending. The resulting invalidation should target the application that was scheduled, not merely the currently selected input. Carrying operation identity in mutation variables makes this easier to reason about.

The current query key contains interviews and applicationId but not organization or user identity. A session-scoped cache policy should be tested under the actual query-client lifetime before claiming isolation. The manually entered ID also needs normalization or validation if whitespace should not trigger requests.

## The score button supplies fixed evaluation values

The selected score mutation always sends overallRating four and recommendation yes, while the user supplies only feedback through a prompt. That means the visible interaction does not let the interviewer choose the full scorecard values represented by the API.

A user might reasonably interpret Submit scorecard as submitting their own overall judgment, so a proposed form should expose rating and recommendation explicitly or label the fixed demo behavior clearly. This is a product truthfulness issue, not a backend type error.

The backend still checks panel assignment and required feedback. The UI displays a score button for each listed interview without a shown per-user assignment check, but server enforcement remains necessary. A nonassigned user with visible interview data can receive a rejection even if the button appears. A controlled UI test should present that outcome clearly.

## Private feedback needs an actual visibility contract

The prompt text calls the feedback private. That word should be supported by a defined read policy and data flow, not only a label. The selected scorecard repository exposes scorecards by interview ID, and the service has a corresponding method; whether and how a route exposes it must be reviewed before claiming a complete privacy guarantee.

A proposal can define who may read submitted scorecards, whether panelists can see each other's feedback before submitting, and whether hiring managers see drafts or only final submissions. These choices affect bias control and collaboration, but the course does not infer a policy from the prompt string alone.

Use synthetic feedback in tests and reports. Do not print real interview evaluations or candidate data to demonstrate access rules. An object-visibility matrix can use record IDs and allowed/denied outcomes without exposing content.

## Outcome feedback and duplicate submission

The selected component does not render score mutation success or error and does not disable the button based on score.isPending. A second submission for the same interviewer and interview can hit repository uniqueness. The user needs to know whether the first scorecard was accepted, the second was rejected as duplicate, or the outcome is unknown.

A proposed UI can display submitted status per interview and offer a separate revision flow if the domain supports it. It should not silently convert duplicate rejection into success unless the server can return the original authoritative scorecard under a defined replay contract.

A controlled test should submit once successfully, attempt again, and inspect both server calls and visible feedback. Another should fail the response after persistence to test unknown outcome. These cases connect browser recovery to the repository pair rule without assuming the UI alone enforces uniqueness.

## Independent exercises

Exercise PC25-A: trace datetime-local to ISO and design a timezone-controlled fixture. Compare UI duration constraints with the route schema and distinguish conversion failure from server rejection.

Exercise PC25-B: propose authoritative panel selection and application-stage binding, including a pending request during application selection change. Explain the visibility consequence of panel assignment.

Exercise PC25-C: replace fixed rating/recommendation with a truthful scorecard interaction and define private-feedback read policy. Include duplicate submission and unknown-outcome recovery without claiming those features already exist.
