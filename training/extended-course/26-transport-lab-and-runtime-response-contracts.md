# 26. Transport lab and runtime response contracts

The [transport runner](labs/transport_lab.mjs) executes copied current frontend helper files for careers, jobs, recruiting, interviews, and pipeline operations. It replaces fetch with a controlled function and records requests. Eighteen assertions establish URLs, headers, payloads, selected error behavior, and pure grouping behavior without mounting React or starting the API.

```powershell
node C:/Users/Owner/Desktop/perch/training/extended-course/labs/transport_lab.mjs
```

The runner uses Node type stripping, built-in modules, an owned temporary directory, and before-and-after source hashes. It does not install dependencies or run the project's TypeScript compiler. A successful import proves these selected files executed under this runtime strategy, not that every workspace package export or browser bundle is valid.

## A fake response should expose the contract under test

The fake fetch records URL and options, then returns a response-shaped object with ok, status, and json. It can also throw a controlled network Error. This is sufficient for the selected helpers because they use those fields and methods. It is not a complete browser Response implementation.

That limitation should be intentional. If a helper later reads headers, streams a body, or uses abort signals, the fake must evolve or the lab must choose a more faithful runtime object. A fake that silently accepts any access can hide missing behavior, while a narrowly shaped fake makes new dependencies visible.

The oracle writes expected URLs and payloads explicitly. It does not derive them by calling another copy of the helper. This makes a wrong endpoint, missing key, or changed reason observable. Use synthetic token strings and do not print real session values in a request-recording test.

## Careers identity crosses the transport unchanged

The runner checks the public jobs URL and the application URL for a selected job. It verifies that name, email, resume text, and idempotencyKey are serialized into the body without dropping the key. It also makes the response non-successful and expects the helper's generic submission error.

This proves forwarding and selected error handling, not the component's key lifetime or the server's promise cache. The full retry story requires all three boundaries: CareersPage chooses identity, the helper transmits it, and CareersService interprets it. A pass at one boundary should not be inflated into an end-to-end idempotency guarantee.

A future transport repair that preserves status and structured issues should add assertions for those fields while retaining ordinary success behavior. The current generic error expectation would then change deliberately as part of the contract evolution.

## Job requests and candidate paging have different observations

The runner verifies bearer-header construction for jobs, PATCH method and status payload for job transitions, and the Reopen label for Closed. These assertions concern the client helper, not the server lifecycle validation. The spread-before-transition mechanism remains a separate domain/service concern.

For candidates, the fake response contains items, total, and nextCursor. The helper returns only items. This directly executes the metadata-discarding behavior that makes CandidateWorkspace a first-page consumer. The lab does not need twenty-six real candidates to establish that projection, although a component test with more than one page is useful for the visible consequence.

The internal application request carries candidateId to a job-specific URL. The runner checks the payload but does not create a candidate or application. A transport test should remain free of hidden persistence side effects so failures can be attributed to request construction.

## Interview and board payloads are explicit

The schedule assertion preserves stage, time, duration, and panel identifiers. The scorecard assertion preserves rating, recommendation, and feedback. These checks establish helper forwarding; the fixed rating and recommendation in InterviewWorkspace are chosen before the helper and need a component test.

The board move helper supplies a fixed reason along with destinationStageId. The reorder helper omits beforeStageId when undefined. That omission differs from sending an empty string or null, which a route schema may interpret differently. The test makes the intended request shape concrete.

The grouping assertion places one application in a known stage and omits an unknown-stage application from all returned columns. This is actual helper behavior, not a server deletion. A diagnostic UI proposal can add an unknown bucket while keeping the transport and domain identities intact.

## Success status does not validate JSON shape

The runner returns a synthetic error-shaped object while ok is true and confirms that listJobs returns it as the selected implementation does. The TypeScript Promise<Job[]> assertion does not validate the runtime JSON. A caller that immediately maps the value can fail later outside the helper.

A proposed runtime schema can reject malformed success data near the transport boundary with a clear category. It should distinguish contract failure from a known server rejection and from network failure. The UI can then avoid rendering arbitrary objects as arrays and choose a safe recovery path.

Do not silently coerce every malformed response into an empty list. That makes a server contract error look like no jobs or candidates, which can mislead users and hide incidents. A truthful unavailable state is often more useful than a fabricated empty result.

## Network errors preserve uncertainty

The fake can reject with a specific Error, and the runner verifies that the helper propagates that object. This establishes the current lack of a universal error wrapper. It does not establish whether the server received or completed the request before a real network failure.

For mutations, unknown outcome should be part of the client contract. A request can fail locally before sending, fail during transport, or receive an unreadable response after a completed server action. A simple Error message alone does not distinguish those points. Command identity and reconciliation can reduce uncertainty, but require server support.

A proposed transport layer can attach operation context without logging sensitive payloads. Use method, route template, nonsecret command identity, and error category. Avoid including resume text, feedback, or bearer token in routine diagnostic output.

## Extend the runner responsibly

Useful next cases include non-success responses for each helper family, malformed JSON rejection, encoded identifiers, and explicit abort behavior if added. Avoid adding tests that merely repeat identical wrappers without a distinct contract risk. The current eighteen assertions were chosen to cover different forwarding and interpretation mechanisms.

A semantic mutation can drop idempotencyKey, change PATCH to POST, remove the response.ok check, or return the whole candidate page instead of items. Each should fail an intended independent assertion. An import or syntax error is an infrastructure failure, not proof that the behavioral oracle is sensitive.

React mutation callbacks, query-cache lifetime, form reset, and DOM download remain outside this runner. Those require component or browser fixtures with controlled promises and explicit provider configuration. The lab is complete at its declared transport scope and provides a stable base for those later experiments.

## Independent exercises

Exercise PC26-A: map the eighteen assertions to request construction, response interpretation, or pure projection. Identify which UI claims they cannot establish.

Exercise PC26-B: design a runtime success-response validator and structured error contract for one helper family. Preserve unknown mutation outcome rather than converting it into an empty successful value.

Exercise PC26-C: choose two semantic mutations and their expected failing assertions, then specify a separate component fixture for a behavior outside this runner.
