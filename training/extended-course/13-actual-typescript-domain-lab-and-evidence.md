# 13. Actual TypeScript domain lab and evidence

The [domain lab](labs/domain_lab.mjs) copies four current TypeScript files into an owned temporary directory and executes them with Node's type-stripping support. It covers interview construction, scorecard persistence rules, mention resolution, comment projection, and notification read state. It does not execute the API service classes, route schemas, browser, database adapter, or TypeScript compiler.

```powershell
node C:/Users/Owner/Desktop/perch/training/extended-course/labs/domain_lab.mjs
```

The runner was executed with Node 22.16.0 in this environment and passed twenty-five assertions. It uses built-in modules only and installs nothing. It hashes the four original source files before and after, then removes only its own verified temporary directory. The copied files retain their actual implementation; their extensions are changed to mts so the child process treats them as modules.

## Type stripping is not typechecking

The child process removes supported TypeScript syntax so runtime JavaScript can execute. It does not prove that the application passes its configured TypeScript compiler, package exports, or build pipeline. Type-only imports disappear and do not require resolving the workspace package at runtime for these selected files.

This scope is useful because the files contain pure functions and in-memory repositories without runtime imports from the workspace package. A service file with constructor parameter properties or runtime package aliases may require a different execution strategy. The runner does not silently transform arbitrary application code to make it fit.

A future full typecheck remains a separate command with its own dependency and configuration prerequisites. Do not report it as passed because the runtime assertions succeeded. Static contracts and runtime guards answer different questions, especially for rating unions and untrusted request bodies.

## Interview assertions use actual domain and repository code

The lab verifies panel deduplication and unchanged input, duration rejection below fifteen, empty-panel rejection, trimmed feedback, retained supplied time, and whitespace-feedback rejection. It then stores an interview and checks organization-scoped lookup and application-scoped listing.

For scorecards, it inserts one pair, rejects another scorecard with the same interview and interviewer, then accepts a different interviewer for the same interview. These assertions establish the selected repository pair rule. They do not establish panel assignment because InterviewService.score is not executed in this runner.

The scheduledAt fixture is deliberately a synthetic string because the selected pure scheduling function does not parse it. Do not interpret that as an HTTP-accepted timestamp. The route schema and full service path may impose additional constraints, and those belong to different tests.

## Mention assertions isolate the parser contract

The directory contains two users and an alias for one. The lab checks case-insensitive matching and user deduplication, then verifies that email-like and punctuation-adjacent forms in its chosen string produce no recipients. Unknown handles likewise do not resolve through the directory.

These examples are intentionally small enough to calculate independently. The oracle does not call resolveMentions to generate its expected result. It writes the expected user list explicitly, preserving the ability to detect a meaningful parser change.

A future property test could explore whitespace and handle characters, but it should retain explicit regression cases for important boundaries. Random generation is most useful when its input domain and shrinking behavior support the actual contract, not when it produces arbitrary text without an interpretable expectation.

## Comment and notification assertions cross a projection boundary

The lab creates a comment with surrounding whitespace and self plus other-user mentions. It checks trimmed body and absence of the directory field. It rejects an empty normalized body. Then it generates notifications and verifies that only the other user receives one and that the notification inherits the comment time.

This establishes the pure projection from a constructed comment to notification records. It does not establish that the supplied directory came from a trusted server-side membership source. The route's trust boundary remains a separate review topic from chapter twelve.

The identifier generator in the fixture is sequential and synthetic. This makes the expected notification ID stable for the mark-read tests without exposing real credentials or user data. A constant generator would be less useful if several records needed distinct identities.

## Read-state assertions prove a narrow idempotent effect

After persistence, the lab checks that another organization cannot read the comment through the scoped method and that the author does not receive the other user's notification. It then attempts markRead with the wrong organization and expects zero changes.

The correct organization and recipient mark one row. Repeating the same call returns zero, and the first read timestamp remains. This is an idempotent state effect for repeated marking of the same already-read notification, not a general guarantee that every collaboration command is idempotent.

Comment creation can still append duplicates on repeated calls with new identities, and the lab does not test a durable replay protocol. Be precise about the operation and state under discussion when using the word idempotent.

## Preservation and cleanup are part of the runner

The runner reads source bytes, copies them, and compares the originals' hashes afterward. It never writes into packages or apps. Its cleanup resolves the generated temporary path and verifies that it is a direct child of the expected temporary root with the lab prefix before recursive removal.

That guard makes cleanup ownership explicit. Educational runners should not remove broad directories or derive deletion targets from untrusted fixture text. The lab's synthetic data stays in memory and its temporary source copies are the only filesystem artifacts it owns.

A failure during compilation or import would be an environment or scope problem, not a passing test of business rules. The runner surfaces such failures instead of counting any nonzero exit as useful evidence. In this executed version, all twenty-five assertions passed and original hashes matched.

## Design a meaningful mutation extension

A future mutation can remove panel deduplication, change the duration comparison, remove pair uniqueness, or overwrite readAt on repeated mark. Each should remain syntactically valid and fail a specific independent assertion. Record which assertion is intended before running the mutant.

Not every mutation belongs to the same layer. Removing service assignment validation cannot be detected by this runner because it does not execute the service. A mutation plan should respect that limitation rather than claim weak tests when the changed code is outside the declared scope.

A source-bound service successor could compile or load InterviewService with actual shared functions and controlled repositories. It would then test assigned versus unassigned users and route-independent service behavior. That is optional future work, not an unfinished claim in the current lab result.

## Independent exercises

Exercise PC13-A: map all twenty-five assertions to pure domain, repository scope, uniqueness, or read-state behavior. Name three important contracts that this runtime lab does not prove.

Exercise PC13-B: design two compiling semantic mutations in the copied files and predict the exact assertion each should fail. Explain why an import error would not count as a killed business-rule mutation.

Exercise PC13-C: specify a source-bound InterviewService successor test and a separate route test. Preserve the distinction between runtime execution, static typechecking, and HTTP validation.
