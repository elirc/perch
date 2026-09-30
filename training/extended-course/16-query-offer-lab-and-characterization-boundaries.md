# 16. Query and offer lab: characterization boundaries

Run the [query/offer runner](labs/query_offer_lab.mjs) after reading chapters fourteen and fifteen. It copies six current pure-function TypeScript files and executes them with Node type stripping. Its thirty-two assertions cover offer lifecycle, fractional ordering, search continuation, funnel and duration calculations, job-function composition, and CSV boundaries.

```powershell
node C:/Users/Owner/Desktop/perch/training/extended-course/labs/query_offer_lab.mjs
```

The command installs nothing and starts no API or browser. It verifies original source hashes and removes only its owned temporary directory after checking the resolved cleanup path. As with the earlier domain runner, successful execution is not a project typecheck or full package build.

## A characterization can document an undesirable result

Several assertions intentionally record current edge behavior rather than an ideal contract. The adjacent-number midpoint equals an endpoint. A missing search cursor returns empty items with a positive total. NaN remains NaN through the selected query normalizer. A bare carriage return does not round-trip through the current exporter and parser as one field.

These passing assertions do not celebrate those outcomes or require preserving them forever. They establish reproducible baselines for a future repair. A repair test should replace the relevant expectation with the newly reviewed contract and retain an explanation of the behavior change.

Do not count a characterization pass as proof of product correctness. It proves agreement between current source and the declared oracle. The value lies in making the discrepancy precise enough to discuss and change safely.

## Offer assertions follow one round and one lifecycle

The runner constructs a Draft, starts a fresh round, rejects an out-of-order approver, records a rejection, and verifies that resubmission clears the current decisions. It separately completes two positive approvals, rejects acceptance before sending, and accepts after a legal send. It also checks that the original draft's decision list remains empty.

The runner does not load InMemoryOfferRepository or execute concurrent saves. Therefore it cannot prove lost-update protection, durable round history, or route authorization. Those are separate design and integration topics from chapter fourteen.

The oracle uses explicit expected statuses and decisions. It does not derive legal transitions from the implementation under test. This keeps a changed transition or approver-order rule observable rather than reproducing the same defect in expected values.

## Ordering assertions include numeric exhaustion

The runner checks default, prepend, append, ordinary midpoint, and reversed-bound rejection. It then evaluates one and one plus Number.EPSILON and expects the current rounded endpoint. That explicit case demonstrates the limitation of assuming every increasing finite pair contains a representable midpoint.

The reorder fixture verifies C before B, unchanged original positions, and move-before-self rejection. It does not test a rebalance or a pipeline version because neither exists in the selected function. A proposed extension should add its own independent fixture rather than reinterpret these assertions as evidence for an unimplemented recovery strategy.

If the source later changes to detect midpoint exhaustion, the current characterization should fail until the course is updated deliberately. That failure would be useful evidence of changed behavior, not automatically a regression in the application.

## Search assertions distinguish page shape from total

The first page returns the two newest synthetic candidates. Inserting a newer candidate before the second request still allows continuation after the retained cursor row. Removing the cursor row produces zero items, a total of two, and offset zero under the selected implementation.

The normalizer assertion confirms a high limit is clamped to one hundred, while a separate assertion confirms NaN is not repaired by Math.min and Math.max. The latter can arise from numeric conversion of invalid query text at a caller boundary. The lab executes the pure normalizer, not the HTTP route that converts strings.

A proposed request parser should reject or default nonfinite values according to an explicit contract before pagination. It should also decide whether fractional limits and offsets are allowed. Merely clamping a value does not make it a finite integer.

## Reporting assertions use small independent arithmetic

The funnel fixture includes one application at each of three known ranks and one unknown stage. The expected reached counts are three, two, and one, divided by the full cohort of four. This independently verifies the rank and denominator behavior discussed in chapter ten.

The duration fixture enters three stages at known UTC times and expects one completed hour in the first and two in the second. The final stage remains open. This is an arithmetic test over supplied events, not evidence that the repository's event history is complete or that an endpoint supplies the intended cohort.

Small fixtures are especially valuable for report semantics because a large dataset can hide a denominator mistake behind plausible percentages. Use hand-calculated examples first, then generated or performance datasets for scale.

## Job composition reveals a spread boundary

The runner creates a job, closes it, and confirms that a direct closed-to-draft transition rejects. It then calls reviseJob with a runtime object containing status draft and passes the result to transitionJob for draft. Because reviseJob spreads the changes object, the status is already draft, and transitionJob's same-status path returns it.

This executes the pure-function mechanism used by the selected JobService composition, but it does not instantiate JobService or call the route. The next chapter traces that caller and defines the service-level test needed to establish the full path. Keep mechanism evidence separate from endpoint evidence.

TypeScript's declared changes type does not erase extra runtime properties from an object. A type assertion or narrower parameter annotation is not a runtime projection. The repair should construct an explicit allowed field object or otherwise validate and separate lifecycle changes before revision.

## CSV assertions expose a specific missing escape

The quoted-field fixture includes a comma, quotes, and a newline and round-trips correctly. The bare-carriage-return fixture is exported without the selected quoting trigger and is parsed as two records rather than one field. The runner expects that current result as a characterization.

A future repair can include carriage return in the export escape condition and add a desired round-trip assertion. It should also review malformed quotes, header behavior, and spreadsheet-specific requirements separately. Fixing one delimiter boundary does not establish a complete CSV standard implementation.

The bulk assertion confirms first-occurrence deduplication order. It does not execute the route's sequential loop or implement replay storage for its idempotency field. The lab's scope remains the pure functions actually copied.

## Independent exercises

Exercise PC16-A: classify the thirty-two assertions into intended contracts and current-edge characterizations. Identify which expectations would change under three proposed repairs.

Exercise PC16-B: design a finite-integer query parser and a strict-midpoint fallback. State which layer should reject invalid input and which should handle representational exhaustion.

Exercise PC16-C: explain the job composition mechanism and CSV carriage-return result using the executed functions. Specify the additional service or HTTP test required before claiming those full entry paths were tested.
