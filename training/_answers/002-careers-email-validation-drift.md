# Incident 002 — sealed answer

## Root cause

`apps/web/src/careers-validation.ts`:

```ts
const EMAIL_PATTERN = /^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$/;
export function isValidApplicationEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}
```

The local-part character class `[A-Za-z0-9._%-]` does **not** include `+`. Any plus-addressed
email — `priya+careers@gmail.com`, `jane+ats@sub.example.co`, the common pattern people use to
tag/filter where an email address was given out — fails the regex and `CareersPage.tsx`'s
`submit` handler returns early with `setEmailError("Enter a valid email address.")` before
`apply.mutate(...)` is ever called. That's why nothing shows up in the API logs or the network
tab: the request is blocked entirely on the client, before it ever leaves the browser.

## The actual server-side rule (ground truth)

`packages/shared/src/recruiting.ts:6-7`:

```ts
const email = input.email.trim().toLowerCase();
if (!email.includes("@") || !input.name.trim()) throw new Error("Candidate name and email are required");
```

The API's real rule is "contains an `@` and a non-empty trimmed name" — deliberately loose (this
is a teaching repo's demo validation, not a production email-format library). `+` is completely
fine as far as the server — and Prisma's `PublicApplicationBody` on the Fastify route, which uses
Zod's `.email()`, which *does* accept plus-addressing — is concerned. The client's regex is
strictly narrower than both the domain rule and the actual route validator. This is client
validation drifting stricter than the API it's supposed to be a preview of, not looser (the more
common and more dangerous direction — but this incident is the "you reject valid users" failure
mode, which is what actually generates support tickets, versus the "you accept garbage" failure
mode which shows up later as bad data).

## Why this hits real candidates immediately, not as an edge case

Plus-addressing (`local+tag@domain`) is part of the email spec (RFC 5233 sub-addressing, widely
supported by Gmail, Outlook, Fastmail, etc.) and is a normal habit for anyone who applies to
multiple jobs and wants to filter or track which posting/company/careers page an email address
came from — exactly the population using a careers page. This isn't a malformed address; it's a
mainstream one that a meaningful fraction of technically savvy applicants (recruiters overlap
with tech candidates on this repo's own domain) will type on the first try.

## The fix

Match the client check to the server's actual rule instead of inventing a stricter one:

```ts
export function isValidApplicationEmail(email: string): boolean {
  return email.trim().includes("@") && email.trim().length > 2;
}
```

(Or, better process-wise: delete `careers-validation.ts` and rely on the browser's native
`type="email"` + `required` attributes already on the `<input>` in `CareersPage.tsx` for the
"give instant feedback" goal, and let the server's `publicApplicationBody` Zod schema
(`apps/api/src/app.ts`, `z.string().email()`) be the single source of truth for anything beyond
that — surfacing its `issues.fieldErrors` on a 400 instead of guessing at a second, divorced
rule on the client. Either answer is acceptable if justified: the key lesson is "don't invent a
second validation rule that isn't provably at least as permissive as the one that actually
decides.")

## What the regression test should assert

Not just "this specific email passes" — assert the **relationship** between the two rules, so a
future stricter-regex regression fails loudly regardless of which specific address someone picks
to test with:

```ts
import { createCandidate } from "@perch/shared";
import { isValidApplicationEmail } from "./careers-validation.js";

it("accepts every email the API's createCandidate would accept", () => {
  const plusAddressed = "jane+perch@gmail.com";
  expect(() => createCandidate({ organizationId: "o1", name: "Jane Doe", email: plusAddressed, resumeText: "x", source: "careers" }, "c1", "now")).not.toThrow();
  expect(isValidApplicationEmail(plusAddressed)).toBe(true);
});
```

This is exactly `apps/web/src/careers-validation.test.ts` already on the incident branch — it
imports the real `createCandidate` from `@perch/shared` (not a copy of its logic) so the test
breaks automatically if either side changes and the two drift apart again, instead of only
protecting the one address someone happened to hardcode.

## A senior's diagnostic path (if you didn't have the diff)

1. Ticket says "nothing fires in the network tab" — that's the single most important detail. It
   immediately rules out the API/server entirely and points at client-side logic that blocks
   the request before `fetch` is called.
2. Grep `apps/web/src/CareersPage.tsx` for where `apply.mutate` is called and read backward from
   there to find every `return` before it — that's the exact spot with `isValidApplicationEmail`.
3. Reproduce with the candidate's literal email pattern (`+` tag) — trivial once you're looking at
   the regex.
4. Ask "what's the server's real rule?" before deciding how to fix the client — the fix must not
   just "make this one email pass," it must make the client no stricter than the API, or the same
   class of bug reappears with the next punctuation character someone forgets.

## Model postmortem (abbreviated)

**Impact**: candidates using plus-addressed emails silently blocked from applying; unknown count
(no rejected-submission telemetry exists on the client — worth flagging as a gap: this codebase
has no way to know how many people hit "Enter a valid email address" and gave up).
**Root cause**: client email regex stricter than server's actual validation rule.
**Detection**: candidate support ticket, days after deploy — no server-side signal existed because
the request never reached the server.
**Fix**: loosen client check to match server rule (or remove it and defer to the server).
**Follow-up actions**: add client-side telemetry/logging when a client-only validation blocks a
submit, specifically so "silent client rejection" incidents like this show up in a dashboard
instead of waiting on a support ticket; add the drift-detecting test shown above as a standing
regression guard.
