# Learner Guide

Perch is studied, not implemented by the learner. For every sprint:

1. Read the milestone and stakeholder story to understand the user outcome.
2. Read the sprint playbook, noting scope, teaching focus, and exclusions.
3. Read commits oldest-to-newest. The history is designed as schema → pure domain
   core/tests → repository/API → UI → ADR/concept.
4. Read inline PR comments at the exact lines they discuss. Compare Author,
   Reviewer, and Stakeholder priorities.
5. Read the design-debate thread and find the documented conclusion.
6. Run the gate, then attempt the PR exercises without reading later sprints.
7. After Sprint 15, revisit earlier reviews using the revealed flaw ledger and ask
   which assumptions reviewers missed.

Do not begin with the final source tree. The teaching value is in how decisions and
invariants evolve across the review history.
