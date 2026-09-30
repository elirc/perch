# 22. Bulk selection, export authentication, and result integrity

Read [BulkWorkspace](../../apps/web/src/BulkWorkspace.tsx), [bulk functions](../../packages/shared/src/bulk.ts), and bulk-stage and export routes in [app.ts](../../apps/api/src/app.ts). The server chapter described sequential partial outcomes. This module asks whether the client sends a meaningful command and presents enough information for a recruiter to recover safely.

## Selection text is not yet a validated batch

The textarea splits input on whitespace and removes empty strings. It stores the resulting identifiers without client-side deduplication or an explicit one-hundred-item check. The helper text says up to one hundred, but the selected button is disabled only when the list is empty.

The route schema limits the original applicationIds array to one through one hundred entries before validateBulkCommand deduplicates it. This differs from the pure helper's unique-item bound. A request with one hundred one copies of one identifier can fail the route array bound even though the pure helper would reduce it to one unique item.

A test should therefore distinguish raw selection count, unique selection count, route acceptance, and normalized command count. Displaying both raw and unique counts can help users understand duplicates, but the server remains responsible for enforcing its request limits.

## The destination is a literal identifier

BulkWorkspace sends destinationStageId as the literal string rejected. The defaultPipeline function generates stage identifiers through the supplied id function; stage names such as Rejected do not imply that the identifier equals that lowercase word. The selected UI does not look up each application's actual rejection stage before sending the batch.

This creates a concrete identity-versus-label exercise. A synthetic pipeline with generated stage ID stage-6 and name Rejected should not be treated as if rejected were its identifier. The current service finds destinations by exact stage ID, so a mismatch can produce failed item results through its missing-destination path.

A proposed bulk action across different jobs needs an even richer contract. Each job can have a different rejection-stage identity. The command can target a semantic terminal outcome that the server resolves per job, or the UI can restrict selection to one pipeline and choose an actual stage ID. State the chosen rule rather than hardcoding a display label as identity.

## Every click creates a fresh key

The run function generates a new UUID for each invocation. The current server bulk route does not implement replay storage for that key anyway, but a future durable contract would need the client to retain one key across retries of the same intended batch.

A new key on every retry tells a replay-aware server that each attempt is a new command. Conversely, retaining a key after the selection or destination changes can replay an old batch. The client should bind key, normalized selection, destination semantics, and reason into one immutable submission object once execution begins.

A controlled test can click twice with unchanged selection after an unknown response and inspect keys. The desired repair should follow the declared retry contract, not simply disable the button and assume duplicate requests are impossible.

## The result summary can hide an error envelope

The selected client parses JSON without checking response.ok, then counts results whose status equals succeeded, defaulting to zero when results is absent. A server error object can therefore become the text zero succeeded rather than a distinct failed-request message.

That summary loses important information: how many items were attempted, which failed, which were skipped, and whether earlier writes may already have occurred before an exception. A recruiter cannot safely decide what to retry from one success count alone.

A proposed response model should distinguish request rejection from a completed per-item result set and from interrupted partial execution. The UI should retain item identities and known outcomes. An unknown item should not be silently counted as failed if the server may have completed it before the connection ended.

## Partial results need stable item identity

For a best-effort batch, render each application identifier with succeeded, known failed, or unknown outcome and a sanitized reason. A retry action should select only items allowed by the chosen recovery contract. Repeating already-successful stage moves can produce already-current-stage errors or different behavior after later changes.

The server's current loop returns rows for success and undefined results but can throw before completing the whole list. A durable proposal could persist per-item outcomes so a client can resume after interruption. That is a new design, not something supplied by the current results array.

A test should inject failure after item A succeeds and before B's outcome is confirmed. It should assert that the UI does not present the batch as entirely rolled back or entirely complete. The lesson is truthful partial-state presentation, not a preference for a particular table layout.

## A normal anchor cannot add the bearer header

The Export candidates control is a plain anchor to the CSV endpoint. The selected authentication flow uses a bearer token held in the WebSession object, and the anchor does not attach that header. Unless some additional mechanism supplies authentication outside the inspected path, this navigation differs from the authenticated fetch helpers used elsewhere.

A controlled browser or request test should establish the actual request headers and response. The source supports the narrower statement that this anchor contains no code to add session.token. It does not prove every deployment fails, because cookies or proxy behavior could alter the environment, but those mechanisms are not demonstrated here.

A proposed authenticated download can fetch with the bearer header, check response status, validate the expected content type, create a blob URL, and clean it up. It should show errors rather than downloading a JSON error as a CSV file. Keep object-visibility parity from chapter eight in scope as well; successful authentication alone does not guarantee the export contains only permitted candidates.

## Export is a data contract, not just a file button

The server maps candidate fields into CSV and joins tags with a separator. A consumer needs to know column meaning, escaping, encoding, and whether the export is a snapshot of the authorized filtered set or all visible candidates. The selected endpoint does not take the CandidateSearch filters shown in another component.

A proposed export-from-search command should carry the same normalized query and scope rules or explicitly say it exports a broader set. Otherwise users can reasonably expect one set of candidates and receive another. A test should compare identifiers represented by the search result and export under the declared contract.

Do not use real candidate data to test download behavior. Synthetic rows containing commas, quotes, newlines, and a standalone carriage return are enough to establish formatting boundaries. The source-bound runner already characterizes the carriage-return gap for the pure functions.

## Independent exercises

Exercise PC22-A: compare raw, unique, and route-limited selection counts and trace a generated Rejected stage identifier. Propose a valid multi-job destination contract.

Exercise PC22-B: design batch submission identity and per-item recovery for success followed by an unknown outcome. Explain why zero succeeded is not an adequate request-error representation.

Exercise PC22-C: specify an authenticated export flow with status checking, cleanup, and object-scope parity. Distinguish source evidence about the anchor from an executed browser request.
