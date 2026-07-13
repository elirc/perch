# Insecure direct object references

An IDOR occurs when a valid user changes an object identifier and reaches data they were not entitled to see. UUIDs are not authorization. Audit every list, detail, nested resource, export, and mutation by tracing: authenticate, establish tenant, load trusted relationships, decide object policy, then serialize or mutate.

The Sprint 11 history preserves a RED test where an interviewer guessed an unassigned candidate ID and received `200`, followed by the GREEN policy fix returning `404`.
