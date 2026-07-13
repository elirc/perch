# Incident response runbook

1. **Declare:** name severity, commander, scribe, affected assets, and start time.
2. **Contain:** disable the narrowest write/read surface, preserve logs, and avoid destructive cleanup.
3. **Assess:** determine tenants, objects, time window, data exposure/corruption, and whether credentials are involved.
4. **Recover:** apply a reviewed fix or rollback; use backup/restore only with measured data-loss bounds.
5. **Validate:** replay the abuse/regression test plus health and tenant-isolation probes.
6. **Communicate:** provide facts, uncertainty, next update time, and required notifications.
7. **Learn:** publish a blameless postmortem with causal and contributing conditions, actions, owners, and due dates.

Severity 1 means active candidate-data exposure or broad integrity loss; page immediately and freeze affected access. Severity 2 means contained workflow loss with a workaround. Severity 3 is degraded noncritical behavior.
