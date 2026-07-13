# Relational Aggregate Boundaries

An aggregate groups data that changes under one consistency rule. Candidate profile
edits do not inherently move an Application. Applying to a job must atomically
establish the candidate/job uniqueness and initial job stage. Reordering a job's
pipeline should not rewrite candidate identity.

Read the schema by asking where uniqueness and history belong. `candidateId + jobId`
is unique because a person has one active hiring process for that opening. Stage is
foreign-keyed through the job pipeline because a stage from another job is invalid.

Exercise: model an archived/reopened application without cloning Candidate.
