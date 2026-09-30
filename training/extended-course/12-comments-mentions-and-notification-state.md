# 12. Comments, mentions, and notification state

Read [collaboration functions](../../packages/shared/src/collaboration.ts), [the collaboration repository](../../packages/db/src/collaboration.ts), and comment and notification routes in [app.ts](../../apps/api/src/app.ts). This chapter follows free-form text into structured mention identities and then into per-recipient read state. It distinguishes parsing a handle from authorizing a notification recipient.

## Mention recognition has a boundary rule

resolveMentions searches for an at-sign at the start of the body or after whitespace, followed by characters from the selected handle pattern. Matching is case-insensitive. It lowercases recognized handles, filters the supplied directory for matching handles, and deduplicates user identifiers in the result.

This means text such as email@Ada does not match the same way as a standalone @Ada. An at-sign immediately after an opening parenthesis is not preceded by whitespace or start under the selected pattern, so that punctuation case deserves an explicit prediction. A recognized unknown handle produces no user identifier because no directory entry matches it.

The returned order follows matching directory entries and user deduplication, not necessarily textual mention order. If the directory lists Grace before Ada while the comment mentions Ada first, the resulting user order can follow the directory. A test should state whether order matters to the product or compare sets when only recipient membership is relevant.

## Directory identity is a trust input

The pure function receives a directory of userId and handle pairs. It does not fetch organization membership or verify that the supplied mapping is authoritative. The selected comment route passes directory data from the parsed request into createComment.

That motivates a trust-boundary review: if notification recipients must be current members visible to the author, where is the directory resolved or validated? A client-supplied mapping should not automatically be treated as authoritative identity merely because the handle text looks familiar. The source establishes the data flow; a synthetic route test can establish the resulting behavior under the intended contract.

A proposed design can resolve handles server-side within the authorized organization or validate submitted identities against a scoped directory. It should define ambiguous handles, renamed users, and unavailable recipients. These are product rules, not features already supplied by the regex.

## Comment construction normalizes and projects

createComment rejects a body that becomes empty after trimming. It removes directory from the stored comment shape, trims the body, assigns identifier and time, and records resolved mentionedUserIds. The mention resolution uses the comment body from the input object before the returned trimmed body is assigned, though leading or trailing whitespace does not normally alter the standalone handles in the foundation cases.

A fixture should assert that directory is not retained on the comment object and that the body is trimmed. It should also distinguish the author identity supplied by the route from any payload text. The selected route uses principal.userId as authorId, which binds ordinary comment creation to the authenticated principal at that boundary.

The function does not sanitize every possible rendering context. Whether comment text is safely displayed depends on the client rendering path, which is outside this selected pure-function lab. Do not infer HTML handling from a string trim or mention parser.

## Notifications exclude self mentions

mentionNotifications takes the structured mentionedUserIds, removes the comment author's identifier, and creates one notification per remaining recipient. Each notification receives a generated identifier, the comment's organization, comment ID, and createdAt. The notification time is inherited from the comment rather than read independently inside this function.

Self-mention suppression does not remove the author's identifier from the comment's mentionedUserIds. It changes the derived notification list. A test should compare both values so a future refactor does not accidentally erase useful mention metadata while trying to avoid self-notification.

Duplicate handles that resolve to one user produce one mentioned user after deduplication, so the notification generator receives a deduplicated identity list under the normal createComment path. A direct caller can still supply a manually constructed comment; decide whether the generator should defensively deduplicate as a proposed contract.

## Comment and notifications are persisted together in one method

The in-memory addComment method appends the comment and then appends the supplied notifications. There is no await between those array operations in the selected body. This gives a straightforward local behavior, but it is not a durable transaction across a future database adapter.

A persistent implementation should decide whether comment creation and notification creation must commit atomically. If notifications can be generated later through an outbox, the comment can commit with an explicit event and derived delivery state. If they must appear immediately, a transaction can preserve the relationship. Both proposals need retry identity so repeated command attempts do not duplicate comments and notifications.

The current route does not show a comment idempotency key. A client retry after an unknown response can therefore create another comment under the ordinary generated-identifier flow. A proposed retry-safe comment command should specify whether identical text is a duplicate or a legitimate second message; content equality alone is usually an ambiguous identity.

## Read state is scoped and monotonic in this method

notifications filters by organization and recipient. markRead loops through stored notifications and changes only rows matching organization, recipient, supplied IDs, and absence of readAt. It returns the number newly marked. Repeating the same mark call leaves already-read rows unchanged and returns zero for those rows.

The first read timestamp is retained because the method skips rows with readAt. This is a meaningful monotonic contract: read status moves from absent to present under this method and does not refresh its timestamp on every repeated request. A test should assert the timestamp, not only the returned count.

The selected API offers a mark-read operation, not an unread revision in this repository interface. If the product adds mark unread, the monotonic assumption changes and tests should be revised deliberately. Do not assume a general notification state machine exists simply because a timestamp field can be changed.

## A multi-tenant read-state fixture

Create notifications for two organizations and two recipients, with some IDs included in the request and others omitted. A Cedar user marking a Birch notification should change nothing under the repository's scope check. A Cedar user marking another Cedar recipient's notification should also change nothing.

Include an already-read notification and a duplicate ID in the request. The selected loop visits each stored row once and uses includes, so repeating an ID does not by itself increment the count twice for one row. The count represents newly changed stored rows, not the number of request identifiers.

This fixture tests repository scoping. The route must still obtain recipientId from the authenticated principal and authorize the organization. A direct repository test cannot prove those request bindings, so an integration plan should include one route-level scope case.

## Independent exercises

Exercise PC12-A: predict mentions for standalone handles, email-like text, punctuation adjacency, duplicate aliases, and unknown handles. State whether returned order follows text or directory.

Exercise PC12-B: trace request directory, author identity, stored comment, and derived notifications. Propose a server-authoritative recipient contract and a retry identity for comment creation.

Exercise PC12-C: build a two-organization, two-recipient mark-read fixture with duplicate IDs and an already-read row. Predict changed count and retained timestamps, and identify the route binding still untested by the repository lab.
