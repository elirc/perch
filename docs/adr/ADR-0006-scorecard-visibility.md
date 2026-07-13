# ADR-0006: Keep scorecards private until submission

## Status
Accepted

## Context
Interviewers can unconsciously anchor on a colleague's opinion. An ATS must preserve independent evidence while a panel is evaluating a candidate.

## Decision
Each assigned panelist submits one immutable structured scorecard. Draft and peer scorecards are not exposed to other panelists. Recruiting staff may review the complete packet after submissions.

## Consequences
The database owns duplicate prevention, the API verifies panel assignment, and the UI asks for an independent rating, recommendation, and evidence. Corrections require an explicit follow-up record instead of silent mutation.
