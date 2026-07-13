# Final concept map

| Product concern | Core concept | Evidence |
| --- | --- | --- |
| Jobs/offers | explicit state machines | illegal-edge tests and ADRs |
| Candidates/applications | relational aggregate identity | unique job application and scoped repositories |
| Sessions/objects | capability plus relationship policy | IDOR RED→GREEN audit |
| Pipelines | event history plus optimistic concurrency | race RED→GREEN and postmortem |
| Careers/bulk | idempotency and partial failure | replay test and per-item outcomes |
| Search/reporting | stable ordered cursors and explicit denominators | insert-continuity test and funnel caption |
| CSV | grammar-aware inverse operations | arbitrary-string round trips |
| Notifications | transactional delivery intent | comment/intent boundary |
| UI | accessible async workflow correctness | focus, live state, recovery audit |
| Operations | evidence-labeled readiness | gates, runbooks, restore story, incident exercise |
