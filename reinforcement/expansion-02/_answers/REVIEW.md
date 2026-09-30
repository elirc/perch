# Sealed capstone and review notes

A patch that assigns every new server object directly into form state fails the unsaved-note case. A patch that refuses all server updates avoids that loss but hides server-only changes. Require a stated field-level policy and a component test proving it is presented correctly.

Do not accept an unconditional retry wrapper shared by searches and application submissions without a separate mutation contract. Inspect key reuse, duplicate prevention, and receipt state. “The client aborted” is not evidence of rollback. The learner should be able to explain why a pure retry-policy test and an application-level idempotency test establish different guarantees.

## Assess a learner's explanation

Ask for the actual input and observable result, then change one assumption. A strong explanation adapts the test or identifies a missing product decision. A weak explanation repeats the reference implementation without explaining why its boundary belongs there.

Do not award runtime evidence for a written plan. Keep “source supports this,” “model reproduced this,” and “application reproduced this” as separate statements. If an existing implementation already handles a scenario, the useful contribution may be a test and a clearer contract rather than another fix.
