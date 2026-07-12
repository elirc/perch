# Sprint 11 — Object-Level Authorization

## Goal
Make every candidate/application endpoint respect tenant and assignment scope.

## Scope
In: policy object, interviewer assignments, repository-scoped reads, IDOR tests.
Out: custom roles and external policy engines.

## Teaching focus
Deny by default, query-time scoping, and why UI hiding is not authorization.

## Planned artifacts
ADR-0011 object authorization; concept note on IDOR.

## Exercises
Guess an unassigned candidate ID; audit every route for load-before-authorize bugs.
