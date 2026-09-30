# 24. Candidate workspace paging and draft preservation

Read [CandidateWorkspace](../../apps/web/src/CandidateWorkspace.tsx), [recruiting transport helpers](../../apps/web/src/recruiting.ts), and candidate and application routes in [app.ts](../../apps/api/src/app.ts). This chapter examines a list that looks complete in the UI but consumes only the first page, and a create form that resets before its mutation outcome is known.

## The candidate helper unwraps one page

listCandidates requests the candidate endpoint without explicit pagination parameters, parses the response as CandidatePage, and returns only items. The API normalizer supplies its default limit of twenty-five. The helper discards total and nextCursor from the returned value.

CandidateWorkspace therefore receives one page of candidates through this path, not necessarily every candidate in the organization. Its selected UI has no next-page control for that query. A small demo dataset can hide this limitation because all candidates fit in the first page.

A test should use more than twenty-five visible candidates and assert which identifiers appear. A proposed complete-directory view can implement continuation or explicitly label the limited result. Do not repair the issue by requesting an arbitrarily enormous limit, because the server clamps limits and the product still needs a scalable navigation contract.

## CandidateSearch and CandidateWorkspace are different consumers

CandidateSearch retains page metadata and provides cursor navigation, while CandidateWorkspace uses a helper that extracts only items. They also use different query keys. Creating a candidate invalidates the candidates demo key in the workspace, but does not explicitly invalidate every candidate-search key in the selected callback.

A proposed invalidation strategy should identify all views affected by creation and any scope or filter dependencies. Broad invalidation can be acceptable for a small app, while targeted invalidation can preserve efficiency. The contract matters more than the choice of convenience API.

A controlled test can load a search view and the workspace, create a candidate that matches the search, and observe both views. If only one refreshes under the chosen configuration, the UI should not pretend all displayed lists are current. Record actual query-client behavior rather than infer every refetch from source keys alone.

## Form reset happens immediately

The create handler reads FormData, calls create.mutate, and resets the form without waiting for success. A later validation or network failure can leave the user without their entered name, email, source, and resume text. The selected component does not render create.isError or preserve a submitted draft for recovery.

A proposed design can clear only after confirmed creation or retain the submitted values separately. If the user begins another candidate before the first response arrives, restoration must not overwrite the new draft. Associate results with a submission identity and define whether simultaneous creation is allowed.

The create button is not disabled by create.isPending in the selected JSX. Client controls can reduce accidental duplicate clicks, but they do not replace server command identity. A test should distinguish UI prevention from durable duplicate suppression, which the current create path does not automatically provide.

## Application creation reuses candidate identity

The Apply to selected job button sends an existing candidate identifier and selected job identifier. This differs from the public careers path, which creates a new candidate before an application. The in-memory application uniqueness rule compares organization, candidate ID, and job ID, so repeated application of the same internal candidate to the same job can be rejected even if a public retry creates another candidate ID.

This is a useful cross-path identity lesson. Email equality is not the repository's application uniqueness key. A recruiter may see two candidate records with the same email while each can have a separate application under the selected rules. A deduplication proposal should define candidate identity and merge semantics rather than assume the existing pair constraint solves duplicate people.

A fixture should include one candidate applying to two jobs, two candidates with the same email applying to one job, and one candidate applying twice to one job. The outcomes demonstrate the actual key without relying on realistic personal data.

## Job selection and pending operations need ownership

The apply mutation receives candidateId while reading jobId from current component state in its mutation function. A proposed improvement can carry both identities as mutation variables and retain them with the outcome. This makes it easier to show which application was created if the user changes the selected job while the request is pending.

The button is disabled only when no job is selected, not explicitly while an application mutation is pending. The selected component also does not render a dedicated apply error. A duplicate or missing-stage failure can therefore lack clear recovery feedback in this view.

A controlled test should select J1, begin applying C1, switch to J2, then resolve or reject the J1 operation. The result message and invalidation should remain tied to J1. Do not claim the source necessarily misroutes the request; the test should establish the actual closure and callback behavior.

## Counts describe loaded data and scope

The component displays applications.data.length as an application count. The helper requests the organization's application list, subject to route capability and object filtering. That count is not necessarily the number of applications for the selected job or for the visible candidate page.

A user-facing label should state the scope. A proposed selected-job count can filter or request that job explicitly, while an organization-visible count can remain broad but should be labeled accordingly. A small fixture with two jobs makes the distinction obvious.

The count also depends on query freshness. Successful apply invalidates applications, but a failed refresh or stale session context can affect the displayed number. A number without loading or error context can appear more authoritative than the underlying state supports.

## Candidate merging is a separate domain extension

If duplicate candidate records are a product problem, merging requires decisions about applications, interviews, comments, offers, and audit identity. Simply changing email uniqueness can reject legitimate historical data or collapse distinct people sharing an address. The current course does not implement a merge.

A bounded proposal can define a manual merge command with source and destination candidate IDs, expected versions, relationship transfer rules, and an audit record. It should preserve application uniqueness and handle conflicts when both candidates already applied to the same job.

This extension is a good independent capstone because it forces cross-collection reasoning. It should remain a proposal until schema, authorization, and recovery behavior are specified and tested with synthetic records.

## Independent exercises

Exercise PC24-A: create a twenty-six-candidate fixture and trace which metadata listCandidates discards. Propose a complete or explicitly paged directory contract and invalidation map.

Exercise PC24-B: design create and apply recovery with preserved drafts and explicit candidate/job operation identity. Include a late result after selection changes.

Exercise PC24-C: compare the three application uniqueness fixtures and design a bounded candidate-merge proposal. State how applications, comments, interviews, and audit evidence would remain coherent.
