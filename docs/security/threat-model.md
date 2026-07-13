# Perch threat model

| Asset | Attacker-controlled entry | Threat | Control | Evidence |
| --- | --- | --- | --- | --- |
| Candidate PII | route IDs, list queries | IDOR / cross-scope read | tenant + assignment policy | Sprint 11 RED→GREEN |
| Pipeline history | concurrent move commands | lost update / forged history | version compare-and-set | Sprint 13 concurrency test |
| Applications | public form retries | replay / duplicate side effects | scoped idempotency reservation | Sprint 13 replay test |
| Imported records | CSV bytes | parser confusion / resource abuse | 1 MiB bound + grammar parser | property and quoted-field tests |
| Repository credentials | commits and dependencies | secret leak / known vulnerable package | gitleaks + high audit gate | CI security jobs |

Trust boundaries are the public careers API, authenticated organization API, repository writes, and fake outbound intent log. Real mail, storage, calendar, and e-sign providers remain out of scope.
