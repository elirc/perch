# ADR-0013: Audit-first security hardening

## Status
Accepted

## Decision
Hardening begins with replayable abuse probes, then changes the narrowest trusted boundary. Concurrency uses compare-and-set, public submissions reserve retry keys, object reads use stored relationships, and CSV uses grammar-aware parsing.

CI blocks known high-severity dependency advisories and leaked secrets. Scanner success means only that configured checks passed; it is not penetration-test certification.
