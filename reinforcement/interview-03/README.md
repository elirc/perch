# 02. Perch: interview preparation

A recruiting workflow combines search results with a candidate application form. Explain request identity, draft ownership, pending and failure states, and the difference between submitting a request and confirming a saved application.

This is an additive third block. Keep the [original foundations](../README.md) and [second practice block](../expansion-02/README.md). This block focuses on explaining, implementing, testing, and defending decisions under interview conditions. The scenarios are synthetic practice cases anchored to the source map, not claims of newly discovered application bugs.

## Start with one interview round

| Round | Practice | Timebox |
|---|---|---|
| 1 | [JavaScript reasoning and live coding](rounds/01-javascript.md) | 30 min per case |
| 2 | [React component and interaction interview](rounds/02-react.md) | 35 min per case |
| 3 | [TypeScript, schemas, and public contracts](rounds/03-typescript.md) | 25 min per case |
| 4 | [Asynchronous JavaScript and API boundaries](rounds/04-async-api.md) | 30 min per case |
| 5 | [Debugging and test-design interview](rounds/05-debugging.md) | 35 min per case |
| 6 | [Junior system-design and data-model interview](rounds/06-design.md) | 40 min per case |
| 7 | [Code-review and take-home defense](rounds/07-review.md) | 30 min per case |
| 8 | [Project explanation and behavioral interview](rounds/08-behavioral.md) | 25 min per case |

Each round has six project scenarios. That makes **48 scenario/round combinations**, not 48 unrelated production incidents. Revisit the same situation from different engineering roles: an algorithm can be correct while its UI ownership, API scope, or verification claim is wrong. Interviewer guidance is kept in a separate folder; close it until after your attempt.

Use the [coding challenge](coding/README.md), [study plan](STUDY-PLAN.md), [project defense](PROJECT-DEFENSE.md), and [scorecard](SCORECARD.md). The three complete mocks are [frontend](mocks/frontend.md), [full stack](mocks/full-stack.md), and [project defense](mocks/project-defense.md). The [all-project interview route](<../../../opusorganize/junior-reinforcement/interview-03/README.md>) explains how to choose projects without trying to finish everything in one sitting.

## Six scenarios

1. **Old search results arrive last:** A recruiter searches for react and then types typescript. The second request finishes first, but the earlier response is still in flight.
2. **A refresh collides with an edited draft:** An incoming application refresh contains an older note while the candidate has unsaved local edits. Decide field ownership before choosing an effect dependency.
3. **Submission is repeated after a timeout:** The candidate sends a form and sees a timeout. The server may have saved it. Clicking again creates uncertainty, not proof that the first attempt failed.
4. **An empty result is mistaken for loading:** The server successfully returns no matching candidates. A view renders a spinner because it checks only whether the array has entries.
5. **A skill score counts duplicates:** A search-ranking exercise should reward distinct required skills. A candidate record repeats React with different case and whitespace.
6. **A hidden profile field leaks:** A result object includes a private note that the search UI does not render. Someone assumes this omission is equivalent to protecting the field.

## Actual source to inspect

- [apps/web/src/CandidateSearch.tsx](<../../apps/web/src/CandidateSearch.tsx>)
- [apps/web/src/CareersPage.tsx](<../../apps/web/src/CareersPage.tsx>)
- [apps/web/src/auth.ts](<../../apps/web/src/auth.ts>)
- [apps/web/src/careers.ts](<../../apps/web/src/careers.ts>)
- [training/README.md](<../../training/README.md>)

Read current symbols and callers before attributing a guarantee to the application. A lab fixture may introduce an explicit version, policy, or field that the app does not have. The local Node challenge verifies its written teaching contract only. React sketches, TypeScript/JSDoc sketches, database plans, and browser claims require their own checks.

The intended audience is a junior software engineer practicing fundamentals and project explanations. Scoring is educational and is not an employer's hiring rubric or a guarantee of interview outcomes. Personal mastery starts **not assessed**.
