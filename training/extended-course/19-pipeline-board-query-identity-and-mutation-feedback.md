# 19. Pipeline board query identity and mutation feedback

Read [PipelineBoard](../../apps/web/src/PipelineBoard.tsx), [pipeline helpers](../../apps/web/src/pipeline.ts), and [RecruitingService](../../apps/api/src/recruiting.ts). This module studies how a board projects applications into configured stages and how command outcomes become visible. It connects current query keys and refresh behavior with the server's version and ordering contracts.

## Columns are a projection, not stored membership lists

groupApplications maps each supplied stage to applications whose currentStageId equals that stage's identifier. PipelineBoard first filters all loaded applications to the selected job, then calls this helper. A column's count is the number of matching currently loaded application values, not a historical funnel count.

Applications whose current stage is absent from the supplied stages appear in no column. That can happen in a deliberately inconsistent fixture or after configuration changes. The board does not create an unknown-stage column in the selected helper. A proposed diagnostic view should make such records visible rather than silently treating them as nonexistent.

Stage order follows the supplied array. The helper does not sort independently, so listStages and repository ordering influence the rendered board. This is a useful separation: grouping tests should assert membership, while ordering tests should establish how the stage list is produced.

## The board loads broad applications and filters locally

The applications query uses the shared demo applications key and fetches the organization's application list. The selected job filter is applied in the component. Stages use a key containing jobId and are disabled until a job is chosen. Jobs use the shared demo jobs key.

This design can reuse data across several workspaces, but it also means a large organization can fetch many applications to show one board. A proposed job-scoped application query should preserve object visibility and include job identity in its cache key. It should not accidentally reuse a broad result under a narrow key or vice versa.

The current keys do not include a user/session identity. Whether that causes stale cross-session data depends on the query-client lifecycle and session transitions. A controlled test should establish those conditions rather than claim a demonstrated disclosure from the key string alone.

## Move commands use the next displayed column

For each application, the UI offers a move to the next column when one exists. The helper sends destinationStageId and a fixed reason describing a board move. The domain move function permits any different stage in the supplied pipeline, so the UI's next-column restriction is a presentation choice rather than the complete server rule.

Reordering columns changes which destination the button presents. A terminal stage placed earlier or later can change the apparent progression. This reinforces that pipeline configuration has business meaning, not only visual layout.

A proposed board should label actions in terms users understand and preserve the actual destination identity in mutation variables. A test can reorder stages, then verify the move request targets the displayed destination and that the server independently validates its membership and authority.

## Mutation feedback is limited in the selected rendering

The move and reorder mutations refresh stages and applications on success. The selected JSX does not render their error states or disable all relevant controls while a mutation is pending. A server version conflict can therefore reject a move without a clear dedicated message in this component's shown output.

A proposed error panel should distinguish stale application version, invalid destination, authorization denial, and transport uncertainty where the transport layer preserves that information. The current helpers throw generic messages, so improving only the JSX cannot recover categories that were discarded earlier.

A controlled test should click a move, return a conflict response, and verify that the application remains in its authoritative column after reconciliation and that the user receives a meaningful next action. Do not assume optimistic movement exists; the selected component relies on refetch after success rather than explicitly moving rows before the server responds.

## Refresh ownership can change during a mutation

The refresh callback invalidates stages for the current jobId and the shared application key. If the user changes jobs while a reorder or move is pending, the intended invalidation target should remain tied to the operation's affected job as well as any shared data. A source review identifies this potential ownership question; a component test must establish the actual callback behavior under the library lifecycle.

A proposed mutation variable can carry affectedJobId and use it for invalidation on completion. The visible selected job can change independently. This avoids treating current UI selection as a substitute for the identity of the completed operation.

The same principle applies to errors: a late J1 failure should not be shown as if a J2 action failed. Store operation context with feedback or clear it deliberately when switching views, according to the product contract.

## Reorder commands need conflict semantics

The UI sends moving and before identifiers, which is better than treating a raw numeric position as user intent. The server computes the position. However, the current service replacement path lacks a pipeline version check, so concurrent reorder requests can still overwrite each other.

A proposed versioned reorder response should return the accepted configuration version and ordered stages. On conflict, the client can reload and ask whether the relative move still makes sense. Automatically repeating move-left after the neighbor changes can produce a different result than the user intended.

A test should include two clients moving different stages from the same starting order. Assert the chosen conflict or merge contract and the resulting order. Do not use application version as a proxy for pipeline version; they protect different state.

## Accessibility and focus are part of recovery

The selected board uses sections, headings, lists, and buttons rather than a drag-only interaction. That provides a useful keyboard-oriented baseline, but a complete accessibility claim requires testing focus, announcements, and error recovery. A successful move can refetch and reorder DOM content, so focus may need deliberate preservation.

A proposed test can focus the move button, complete the mutation, and verify where focus lands and what status is announced. An error should be discoverable without requiring the user to notice an unchanged column visually. Use role and label assertions alongside behavior, not as a substitute for it.

A large-board optimization such as virtualization should retain these interaction contracts. Faster rendering that loses focused controls or hides error feedback is not a complete improvement.

## Independent exercises

Exercise PC19-A: construct a board fixture with one unknown-stage application and two jobs. Predict grouping, counts, and omitted records, and separate grouping from stage ordering.

Exercise PC19-B: design pending, success, conflict, and unknown-outcome feedback for move and reorder. Include a selected-job change before the earlier operation completes.

Exercise PC19-C: propose a job-scoped query and pipeline-version contract with focus-preserving recovery. State which source facts are current and which component or server tests remain proposed.
