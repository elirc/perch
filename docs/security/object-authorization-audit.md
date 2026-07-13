# Object authorization route audit

| Surface | Tenant check | Assignment check for interviewer | Outside-scope result |
| --- | --- | --- | --- |
| Candidate list/detail | Yes | Panel → application → candidate | filtered / 404 |
| Application list/activity | Yes | Panel → application | filtered / 404 |
| Interviews and scorecards | Yes | Panel membership | 404 / 403 |
| Candidate comments | Yes | Candidate visibility policy | 404 |
| Candidate writes and offer commands | Yes | interviewer lacks manage capability | 403 |
