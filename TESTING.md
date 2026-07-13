# Testing Perch

This is the test README for Perch. It explains why tests were added, what each kind of test teaches, and how a junior software engineer can make a useful contribution without chasing a coverage percentage.

## Why these tests exist

Tests are executable claims about behavior. They shorten the feedback loop when we change code, preserve lessons from past defects, and give reviewers evidence that an important rule still holds. The most valuable tests in Perch protect business and trust boundaries:

- an offer cannot skip approval states;
- two copies of one public submission create one application;
- an interviewer cannot read an application without an assignment;
- a report does not pretend an unfinished stage has a duration;
- arbitrary CSV fields survive an export/import round trip.

These cases were added because a regression would be expensive or hard to notice in a happy-path demo. That is a better reason than “this line was uncovered.” Coverage can reveal untested areas, but it cannot tell us whether our assertions matter.

## The testing layers in this repository

| Layer | What it proves | Perch example |
| --- | --- | --- |
| Pure domain unit test | A business rule holds without I/O | [`offers.test.ts`](packages/shared/src/offers.test.ts) |
| Policy test | Authorization denies and permits the right objects | [`object-policy.test.ts`](packages/shared/src/object-policy.test.ts) |
| Boundary/integration test | HTTP validation and collaborating services behave together | [`careers.test.ts`](apps/api/src/careers.test.ts) |
| Concurrency test | Interleavings do not bypass an invariant | [`concurrency.test.ts`](packages/db/src/concurrency.test.ts) |
| Property-based test | A rule holds over many generated inputs | [`bulk.test.ts`](packages/shared/src/bulk.test.ts) |

Most changes need several focused tests, not every possible layer. Start at the lowest layer that can observe the behavior accurately. Move outward when the risk lives in integration, serialization, authentication, persistence, or concurrency.

## What a strong test looks like

A strong test is:

- **behavior-focused:** its name states a rule a user or stakeholder cares about;
- **arranged clearly:** readers can see the relevant starting state;
- **observable:** it asserts an outcome through a public boundary, not a private implementation detail;
- **deterministic:** it controls time, IDs, randomness, and external effects;
- **isolated:** it does not depend on test order or data left by another test;
- **small:** it has only enough setup and assertions to explain one behavior;
- **diagnostic:** when it fails, the name and assertion point toward the broken contract.

The API tests inject deterministic ID and clock functions. The reporting test uses fixed timestamps. The property test lets `fast-check` generate inputs and shrink a failure to a small counterexample. These techniques make failures reproducible.

## A repeatable workflow

1. Write the behavior as a sentence: “When the same application request arrives twice at once, both responses identify one application.”
2. Identify the risk: retries, authorization, invalid state, boundary data, or collaboration between components.
3. Arrange the smallest representative state. Prefer builders or domain functions over a large fixture.
4. Make the test fail for the intended reason. A test that was never seen failing may not test the new behavior.
5. Add the smallest production change that makes it pass.
6. Refactor names and setup while keeping the test green.
7. Run the focused test, then the whole gate before opening a pull request.

This is often called red-green-refactor. “Red” must be a meaningful assertion failure, not a syntax error or broken fixture.

## Commands

From the repository root:

```bash
# Run every test package
pnpm test

# Run one package while iterating
pnpm --filter @perch/shared test
pnpm --filter @perch/api test

# Run the complete pre-merge quality gate
pnpm gate
```

Use a focused command during development for fast feedback. Always run `pnpm gate` before requesting review because a local unit test cannot reveal lint, type, build, or cross-package failures.

## What to test first

When time is limited, prioritize:

1. invariants that protect money, permissions, or irreversible state;
2. failure and negative paths, especially deny-by-default behavior;
3. boundaries such as parsers, HTTP inputs, repositories, and external intents;
4. retries, races, and transitions where ordering matters;
5. the exact behavior of a defect before fixing it;
6. representative happy paths that prove the feature is usable.

Do not spend the first hour testing trivial getters, library behavior, or private helper calls. Those tests are easy to write but often make refactoring harder without adding confidence.

## Common traps

- **Testing the implementation:** asserting which private helper was called couples the test to today’s code shape. Assert the returned state or boundary effect instead.
- **Mocking everything:** a forest of mocks can pass while the real collaborators disagree. Prefer pure domain tests or small in-memory integrations.
- **Using sleeps:** timing-based waits make concurrency tests slow and flaky. Coordinate work with promises, barriers, or controllable adapters.
- **Overloaded tests:** one test with several unrelated scenarios is difficult to diagnose. Split it by behavior.
- **Snapshotting without intent:** large snapshots hide important changes in noise. Prefer specific assertions for business rules.
- **Only testing success:** malformed input, missing permission, duplicate requests, and illegal transitions deserve first-class tests.
- **Chasing 100% coverage:** uncovered critical logic matters; covered code with weak assertions can still be broken.

## Review checklist

Before approving a test change, ask:

- Does the name describe behavior rather than a method?
- Would the test fail if the claimed rule were removed?
- Is the result observed through a stable public boundary?
- Are time, IDs, randomness, and external effects controlled?
- Does the test include a negative or boundary case when the risk calls for one?
- Can another engineer understand the fixture without reading the implementation first?
- Is concurrency truly exercised concurrently rather than as two sequential calls?
- Does the full gate pass?

## Practice ladder

If you are building testing judgment, work through these in order:

1. Add a table-driven unit test for several invalid offer transitions.
2. Add a policy test showing that an assigned interviewer still cannot reach an unrelated application.
3. Add an API test for malformed public application data and assert the boundary status and response.
4. Extend a property-based CSV test with an invariant you can state independently of the implementation.
5. Design a repository contract test that every in-memory and future Postgres adapter must pass.

For each exercise, explain the risk in the pull request before showing the code. That habit turns a test suite from a pile of examples into shared engineering reasoning.
