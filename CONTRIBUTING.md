# Working Agreements

- Work one sprint at a time from an up-to-date `main`; never keep two PRs open.
- Write the pure domain rule and DB-less test before repository, API, or UI wiring.
- Keep TypeScript strict. Avoid `any`; every unavoidable escape needs `// WHY:`.
- Validate untrusted HTTP input with Zod and authorize every object read and write.
- Preserve append-only audit history and transaction boundaries around state change.
- Use 4–10 ordered teaching commits with `Why this way:`, `Notice:`, `See also:`,
  and `Refs #N` in every commit body.
- Use `// LEARN:`, `// WHY:`, `// GOTCHA:`, and `// TRY:` comments deliberately.
- Add one ADR and one concept note per sprint.
- Require local and GitHub lint, typecheck, test, and build gates before squash merge.
- Post 8–11 inline review comments, a short Author/Reviewer exchange, one design
  debate, and learner exercises on every PR.
- Never reveal a planted flaw before its harvest sprint.
- Prefer in-memory repository fakes in CI; production adapters target Postgres.
