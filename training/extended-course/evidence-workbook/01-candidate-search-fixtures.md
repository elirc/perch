# 1. Predict candidate search from a fixed dataset

This workbook adds concrete calculation practice to the main Perch course. It reads [searchCandidates](../../../packages/shared/src/search.ts) as a pure function over a supplied candidate array. The function has no organization argument and does not establish which candidates the caller is authorized to supply. Keep dataset authorization and local filtering as separate boundaries.

## The fixture

Use six synthetic candidates in organization Cedar. All timestamps use the same normalized UTC representation. Candidate c6 was created on September 6 and is Ada Byte, with resume text TypeScript systems, source careers, and tags staff and remote. Candidate c5 was created on September 5 and is Ben Lane, with resume text TypeScript, source referral, and tag staff. Candidate c4 was created on September 4 and is Cora May, with resume text Python, source careers, and tags junior and remote.

Candidate c3 was created on September 3 and is Dina Lake, with resume text Rust TypeScript, source referral, and tags staff and remote. Candidate c2 shares exactly c3's creation timestamp and is Eli North, with resume text TypeScript, source careers, and tags Staff and remote. The uppercase S is intentional. Candidate c1 was created on September 1 and is Faye Stone, with resume text Python, source referral, and tags staff and remote. Give each an email based on its ID at example.test.

Write the fixture as a table before calling the function. The expected unfiltered order is descending creation text, then descending ID text for ties. With these simple IDs and timestamps, c3 precedes c2. The ordering rule is not candidate name, relevance score or application stage.

## Text filtering

The query text is trimmed and lowercased. The function concatenates candidate name, email and resume text, lowercases that string and checks whether it contains the whole query string. It does not tokenize the query into independently matched words or rank matches by field weight.

Predict the result for padded TypeScript text. Then compare it with TypeScript systems and systems TypeScript. The first phrase appears in Ada's resume in that order. Reversing the words does not automatically match the same resume. A learner who assumes bag-of-words semantics will produce a different answer from this implementation.

An empty or whitespace-only text becomes a falsy trimmed string and therefore does not restrict the candidates. A text search can also match an email or name. Include one email fragment case so the oracle is not accidentally limited to resume content.

## Source and tags

Source filtering uses exact equality when a source value is present. It does not trim or lowercase that value in searchCandidates. Tags use an every condition: each requested tag must appear in the candidate's tags array. Requested tags are therefore combined with AND rather than OR.

Case remains significant for source and tags in the inspected helper. Staff and staff select different fixture rows. The text query's case normalization does not imply that the same policy applies to every filter. This is a useful example of why normalization must be traced per field.

Predict four sets: source referral; tags staff and remote; text TypeScript with source referral; and all three filters combined. Then explain why the combined result is an intersection. A test that independently verifies each filter but never combines them could miss an accidental OR between filter categories.

## Query normalization is a different function

normalizeCandidateQuery supplies defaults, clamps offset at zero and limit between one and one hundred, and removes duplicate tag strings through a Set. It preserves distinct case variants. It does not perform integer rounding or comprehensive numeric validation in the inspected helper. Higher-level route validation may impose additional rules, but this local function does not prove them.

Compare the stored normalized query with the effective text used during search. Padded text can remain padded in the normalized query object while searchCandidates trims it when filtering. Avoid describing one canonical query representation unless the actual application boundary defines it.

## Independent oracle

Build expected results with a hand table of Boolean columns: text matches, source matches, each required tag matches, and final inclusion. Sort only the included IDs using the fixture's declared order. This is more independent than invoking searchCandidates twice and comparing the outputs.

Keep total separate from page size. Total counts all filtered candidates before pagination, while items contains only the selected page. A page with two rows can legitimately report six total. That distinction becomes essential in the next chapter's pagination histories.

## Exercises

S1: predict the ordered IDs for text TypeScript, source referral, tags staff plus remote, the full combined filter, uppercase tag Staff and source Referral with an uppercase R. Include total for each query.

S2: compare the two-word phrase in both orders and a whitespace-only query. Explain the role of concatenated fields and why this is not a relevance-ranking function.

S3: normalize an offset of minus four, a limit of five hundred and tags staff, staff, Staff. State which distinctions remain. Propose separate HTTP validation cases for fractional and nonfinite numbers without claiming that this helper already rejects them.

[Workbook index](README.md) · [Worked answers](answers.md)
