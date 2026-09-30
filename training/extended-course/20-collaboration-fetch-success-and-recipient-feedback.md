# 20. Collaboration fetch success and recipient feedback

Read [CollaborationPanel](../../apps/web/src/CollaborationPanel.tsx), [collaboration domain functions](../../packages/shared/src/collaboration.ts), and comment routes in [app.ts](../../apps/api/src/app.ts). This chapter examines a common asynchronous mismatch: a fulfilled fetch promise is not automatically a successful business request. The distinction affects both mutation callbacks and the shapes rendered by queries.

## The add mutation returns a Response

The selected add mutation calls fetch and returns its promise without checking response.ok or parsing the response. Fetch can fulfill with an HTTP error response. Under the mutation function's returned promise, that can be treated as a fulfilled operation and invoke onSuccess, which invalidates comments.

This is a source-derived mechanism, not a claim that every comment failure appears successful to a user. A controlled mutation test should return a synthetic 403 or 422 Response, observe the callback path, and inspect whether any error feedback is rendered. The proposed repair should reject known HTTP failures before success invalidation.

A network rejection is different: fetch itself rejects, so the mutation promise rejects. If the UI handles only one of these categories, behavior varies with transport versus server failure. The contract should classify them deliberately rather than rely on the word success in a library callback.

## The form resets before the outcome

The submit handler reads FormData, starts add.mutate, and immediately resets the form. If the request later fails, the user's text has already been removed from the input. The selected component does not show a draft-preservation mechanism or a mutation error message.

A proposed design can retain the draft until confirmed success, or preserve a submitted copy that can be restored on failure. It should also decide what happens if the user begins a new draft while the old request is pending. Restoring the old text blindly after a late failure can overwrite the new draft.

A generation or submission identity can connect each result to its own draft. A controlled test should submit text A, start editing text B, then fail A and verify B is not lost. This is more precise than simply asserting that a textarea is nonempty after any error.

## Query functions assume array-shaped JSON

The comments and notifications queries parse JSON and cast it to expected array types without checking response.ok or validating shape. The rendering then calls map for comments and filter for notifications when data is present. A truthy error object is not an array, so the cast does not make those methods safe at runtime.

A proposed transport helper should check status and validate the minimal response shape before returning success data. The UI can then render a stable error state rather than accidentally treating an error envelope as a collection. TypeScript assertions do not transform server JSON into the promised structure.

A test can use three responses: valid array, HTTP error object, and successful malformed object. The second is a known server rejection; the third is a response-contract failure. Both should avoid normal list rendering, but they may need different diagnostic categories.

## Query keys omit recipient identity

Comments are keyed by candidateId, and notifications use a single notifications key. The functions read session.token and hardcode the demo organization in their URLs. If a query client survives a session change, cache identity needs a policy that prevents one user's recipient-specific notification data from being treated as another's current data.

The source key omission motivates a controlled session-switch experiment; it does not independently prove an actual leak. The test must establish provider lifetime, cache reuse, and render timing. A proposed key can include nonsecret organization and user identity, while sign-out can clear or invalidate appropriate scopes.

Do not put raw bearer tokens in human-readable logs or reports to solve cache identity. Stable nonsecret user and organization identifiers are usually clearer for the educational model, with session generation where needed for late-response ownership.

## The UI supplies an empty mention directory

The add request includes directory as an empty array in the selected component. resolveMentions can only resolve handles present in the supplied directory, so comments created through this exact UI path do not derive recipients from typed handles under that input. Other API callers can supply a directory, which is a separate trust-boundary concern from chapter twelve.

This explains why typing a visible @handle is not sufficient evidence that a notification will be created. A proposed mention picker or server resolver should connect text to authoritative user identities and show which recipients will be notified. The current regex and UI text alone do not provide that experience.

A test should verify the actual request body rather than infer mention behavior from the label Team collaboration. Product labels express intent; payloads and server logic establish current behavior.

## Notification freshness is independent of comment refresh

On add success, the selected callback invalidates comments for the current candidate. It does not explicitly invalidate notifications. Even if a future UI sends a populated directory and creates notifications, the current author's notification list may not need a refresh for self-excluded mentions, while other recipients need their own refresh mechanism.

A notification design can poll, subscribe, refetch on focus, or use another explicit freshness policy. The selected source does not establish real-time delivery. Avoid promising instant updates merely because the backend appends notification records synchronously.

A useful test separates record creation from recipient observation. Create a comment as one user, verify the recipient-scoped repository record, then establish how the recipient's UI fetches and announces it. Each step needs its own evidence.

## Read-state controls are absent from this panel

The panel displays unread count but does not show a mark-read action in the selected JSX. The API and repository support markRead, yet the visible component does not expose the complete lifecycle. A proposed extension should define whether opening a notification marks it read, whether bulk marking is available, and how failures affect the count.

Optimistically decrementing unread count can improve responsiveness, but rollback must be tied to the correct recipient and request. Repeated mark requests are locally idempotent for already-read rows under the repository rule, which helps retry, but a stale cached count can still mislead the user.

A test should compare authoritative notification state with displayed count after success, failure, and a session switch. Do not use a count alone to infer which notification changed; include identifiers and read timestamps in the fixture.

## Independent exercises

Exercise PC20-A: distinguish fulfilled HTTP error, network rejection, and malformed success data in the selected fetch paths. Design a transport contract that prevents error objects from being rendered as arrays.

Exercise PC20-B: design draft preservation for A failing after the user starts B. Include operation identity and a confirmed-success reset rule.

Exercise PC20-C: trace empty directory to zero recipients, then propose authoritative mention selection, recipient-scoped cache identity, and a mark-read UI with truthful freshness evidence.
