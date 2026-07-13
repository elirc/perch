# Course retrospective

## What the sequence taught

Sprints 1–5 established vertical delivery: pure job rules, repository ports, authenticated organization context, relational candidate/application identity, pipeline activity, and a deliberately narrow public boundary. `v0.5.0` was a usable MVP, not an architecture skeleton.

Sprints 6–10 expanded collaboration and decision workflows. Structured scorecards, resolved mentions, saved views, bounded batches, and offer state machines each separated user intent from durable identity. Review comments connected local lines to earlier concepts so the curriculum accumulated instead of resetting.

Sprints 11–13 changed the evidence standard. IDOR, pagination drift, concurrent moves, application replay, and CSV corruption were first preserved as failing tests. The fixes became easier to justify because each addressed an observed invariant at a trusted boundary. Security scanning and dependency auditing complemented those tests without being presented as certification.

Sprints 14–15 treated accessibility, seed data, restore stories, incident response, and claim labeling as engineering correctness. The final repository can be run, demonstrated, audited, and challenged without pretending fake integrations or local measurements are production infrastructure.

## Where review failed—and improved

The planted flaws were plausible because reviewers used a correct but incomplete lens:

- “Is this transition legal?” omitted “Can two legal commands race?”
- “Is the route tenant-scoped?” omitted “Is this interviewer assigned to this object?”
- “Is the page bounded and sorted?” omitted “What changes between page requests?”
- “Is submit disabled?” omitted “What does the network retry?”
- “Does the serializer quote?” omitted “Does the parser understand the same grammar?”

Later reviews added explicit prompts for interleavings, replays, relationship scope, mutation between requests, and adversarial generator domains. The lesson is not reviewer perfection; it is designing review systems that learn from escaped assumptions.

## Evidence inventory

- 15 sequential merged PRs, 60 stakeholder/task issues, and 15 closed milestones.
- Ordered commits with required rationale, notice, cross-reference, and issue linkage.
- Nine inline teaching comments, an author/reviewer exchange, design debate, and sign-off on every sprint PR.
- Focused unit/integration/property tests plus repository-wide lint, type, test, and build gates.
- Secret scan and high-severity dependency audit in CI.
- Deterministic `pnpm seed`, verified `pnpm dev`, web `200`, and API health proof.
- ADRs 0001–0015, concepts, security/performance/accessibility audits, runbooks, and simulated postmortem.

## Honest limits and next boundaries

Perch has no live Postgres migration proof, real email/calendar/e-sign providers, object storage, observability backend, penetration test, production load test, or measured cloud restore. A responsible v2 would validate the repository contracts against Postgres, add transactional outbox workers, measure restore and latency budgets in staging, introduce provider failure simulations, and design regional data residency before considering multi-region writes.

## Suggested final exercise

Choose one integration boundary and write its failure model before its adapter: timeouts, replay identity, ordering, partial completion, audit evidence, privacy scope, operator recovery, and a test that fails without the control. Then review it using every blind spot in the revealed ledger.
