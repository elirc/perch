# 29. Repository parity, clones, and Prisma boundaries

Read [job repositories](../../packages/db/src/index.ts), [recruiting repository](../../packages/db/src/recruiting.ts), [offer repository](../../packages/db/src/offers.ts), and [demo server](../../apps/api/src/server.ts). Perch includes both an in-memory job implementation and a Prisma-shaped adapter interface, while the selected server constructs demo repositories. This chapter compares actual adapter contracts without claiming a live database was exercised.

## In-memory does not always mean shared references

InMemoryJobRepository uses structuredClone when storing and returning jobs. A caller changing a returned object does not automatically mutate the stored job through the same reference. The recruiting and offer repositories use different selected patterns, often storing and returning the supplied values directly.

This difference matters to tests and service design. A fixture that accidentally mutates a returned candidate may affect an in-memory store while a similar mutation of a returned job does not. An adapter contract should state whether returned values are immutable by convention, cloned snapshots, or live mutable references.

TypeScript Readonly is a compile-time restriction, not a runtime freeze of nested arrays or objects. Tests using JavaScript or casts can still expose aliasing. A migration to a database naturally changes reference behavior, so services should not rely on accidental in-memory sharing as their persistence mechanism.

## Job create and update have distinct checks

The in-memory job create rejects an existing identifier. Update finds the existing row and requires matching organization before replacing it with a clone. FindById scopes identity by organization, and list filters organization before cloning results.

The Prisma adapter's update uses a where clause containing id and sends the converted job data. It does not include organization in that update where object in the selected interface. The service normally obtains a scoped job first, but the adapter's direct-call contract differs from the in-memory update check.

A repository parity test should expose that difference explicitly. It should not assume two classes implementing one TypeScript interface enforce identical authorization preconditions. Decide whether organization binding belongs in every adapter update or is a required service precondition, then make that contract consistent and testable.

## Persistence conversion is an observable boundary

The Prisma-shaped record uses Date values for createdAt and updatedAt and string status. toDomain checks that status belongs to the known set, then converts dates to ISO strings. toData converts domain timestamp strings into Date objects.

A test should cover valid normalized timestamps, unknown persisted status, and invalid timestamp inputs. The selected code rejects unknown status explicitly, but invalid Date behavior can surface during conversion or the underlying adapter. Do not assume every string accepted by a domain type becomes valid persisted time.

The adapter's list requests createdAt descending from the client. The in-memory list does not explicitly sort by createdAt in its selected implementation. This is another parity question: should list order be a repository guarantee or should callers sort? A test should state the intended contract rather than rely on incidental Map insertion order.

## A Prisma-shaped client is not a database execution

The interface describes methods and argument shapes for job create, update, findFirst, and findMany. A fake implementing that interface can verify query construction and conversion. It cannot prove database constraints, transaction isolation, indexes, or actual query plans.

The selected demo server uses createDemoRepositories, so the existence of PrismaJobRepository does not establish that the running demo persists jobs in a database. A course report should distinguish adapter source inspection, fake-client contract tests, and real database integration.

No dependency installation or database migration is required for this design module. A future integration test should use an isolated owned database or schema and record exact setup and cleanup. It should not operate on real recruiting data merely to verify an adapter method.

## Cross-collection operations need transaction propagation

CareersService writes candidate, application, and outbound records through separate repository methods. A durable adapter must define how one transaction context reaches all of them if atomic application acceptance is required. Three individually transactional methods do not form one transaction around the service workflow.

One proposal passes a transaction-scoped repository bundle into the command. Another uses a unit-of-work interface that exposes the participating operations. The design should make it difficult to accidentally call a root client halfway through a transaction, because that write could escape rollback.

A test can inject a failure after application creation and assert candidate, application, outbound intent, and attempt outcome all roll back under the proposed contract. A fake transaction that merely records calls without modeling commit boundaries is insufficient to prove a real adapter's rollback behavior.

## Unique constraints should match domain identity

Application uniqueness currently compares organization, candidate ID, and job ID. Scorecard uniqueness compares interview and interviewer. Offer storage has only map identity replacement in the selected repository. A durable schema should preserve or deliberately change these keys according to product requirements.

Do not substitute email uniqueness for candidate identity without a merge policy. Do not use a generic unique-violation handler to label every collision as a duplicate application. The error must be mapped according to the actual constraint that failed, while unrelated integrity failures remain visible as different problems.

A contract suite can use named synthetic constraints and explicit conflict cases. The goal is not to mirror SQL syntax in unit tests but to establish the business outcome and unchanged-state guarantee when a particular uniqueness rule is violated.

## Concurrency contracts differ by aggregate

Application saves use a version predecessor check in the in-memory repository. Offer saves replace without a version. Pipeline replacement also lacks that application-version protection. A migration should not assume one optimistic-concurrency pattern already covers every aggregate.

Inventory each command's read, compute, and save sequence. Decide which requires expected versions, atomic claims, or transaction serialization. A status field alone is not a version, and a timestamp can be a poor substitute if precision or simultaneous updates make equality ambiguous.

A parity suite should execute the same stale-write scenario against each adapter implementing the proposed contract. It should also assert audit or activity records, because a rejected state update must not leave a spurious accepted event.

## Independent exercises

Exercise PC29-A: compare clone and alias behavior across job, candidate, and offer storage. Define an explicit returned-value ownership contract and a test that catches accidental shared mutation.

Exercise PC29-B: design parity tests for organization-scoped update, list ordering, status conversion, and timestamp conversion across in-memory and Prisma-shaped job adapters.

Exercise PC29-C: propose transaction propagation for public application acceptance and distinct unique/version constraints for applications, scorecards, offers, and pipeline configuration. Separate fake-client evidence from real database guarantees.
