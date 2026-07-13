# Revealed flaw ledger

These five flaws were intentionally planted without disclosure in their planting PRs, then harvested later with a committed failing test and a distinct fix. They are revealed only now so early reviews remain authentic exercises.

| # | Plant | Harvest | Review blind spot | RED → GREEN evidence |
| --- | --- | --- | --- | --- |
| 1 | S04 / PR #20 | S13 / PR #65 | Stage legality and history shape looked correct, but the repository unconditionally wrote a state derived from a stale version. | `28e9576` → `96bdcc7` |
| 2 | S05 / PR #25 | S13 / PR #65 | UI pending state looked sufficient, but transport retries could create two candidates/applications. | `8b26b1a` → `20e42eb` |
| 3 | S06 / PR #30 | S11 / PR #55 | Capability and tenant checks were praised near scorecard assignment checks, but candidate detail lacked object assignment. | `ad2c966` → `cec506e` |
| 4 | S08 / PR #40 | S12 / PR #60 | Bounded deterministic ordering looked correct on static data, but offset continuation drifted after inserts. | `52c616e` → `4e71b85` |
| 5 | S09 / PR #45 | S13 / PR #65 | Export escaping and simple property tests created confidence while the import parser still split physical lines and commas. | `36b7650` → `6c07172` |

## Review lessons

- Review interleavings, retries, and mutations between requests—not only isolated requests.
- Trace every object read independently; nearby correct authorization does not transfer.
- Inspect generator exclusions. A property test can systematically avoid the dangerous grammar.
- Put controls at durable or parsing boundaries; UI conventions are not security or integrity controls.
- Preserve RED commits. A passing final suite explains less than the exploit and correction together.
