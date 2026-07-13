# Sprint 12 performance evidence

| Path | Dataset | Query budget | Payload budget | Claim |
| --- | ---: | ---: | ---: | --- |
| Candidate page | 10,000 synthetic rows | 1 | < 100 KiB | Algorithm/index design; local measurement required |
| Funnel report | one job, 10,000 applications | 2 | < 100 KiB | In-memory test evidence only |

The concurrent-insert continuity test is deterministic correctness evidence. It is not a latency benchmark.
