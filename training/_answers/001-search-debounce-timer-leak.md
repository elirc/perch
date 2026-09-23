# Incident 001 — sealed answer

## Root cause

`apps/web/src/debounce.ts`:

```ts
export function debounce<Args extends unknown[]>(fn: (...args: Args) => void, waitMs: number): (...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    timer = setTimeout(() => fn(...args), waitMs);
  };
}
```

`timer` is assigned but never read except to be overwritten. A correct debounce must
`clearTimeout(timer)` (if one is pending) *before* scheduling the new one, so that only the
most recent call survives. This implementation schedules a new independent timer on every
call and lets every previous timer keep running to completion. Typing "ada" (three
keystrokes, each < 300ms apart, per `CandidateSearch.tsx`'s `applyText(value)` call on every
`onChange`) schedules three separate `setTimeout` calls, none cancelled. All three eventually
fire: `setText("a")`, then `setText("ad")`, then `setText("ada")`, roughly 300ms apart from
each keystroke that scheduled them — so the query fires three times instead of once for one
five-second burst of typing. On a real word or a full search phrase, every keystroke becomes
its own eventual API call; "debounced" only in the sense that each call is *delayed*, not that
calls are *coalesced*.

## Why the request-volume symptom looks the way it does

Before the change: N keystrokes = N immediate `useQuery` refetches (query key changes N
times), each fired the instant the key changes, no delay.

After the (buggy) change: N keystrokes still eventually produce (up to) N refetches — the
`debounce` never reduces the *count*, it just delays and staggers them 300ms after each
keystroke instead of firing all N immediately. Depending on typing cadence this can actually
be **worse** than no debounce at all: a recruiter who pauses mid-word (e.g. typing "ada",
pausing, then continuing) can get overlapping in-flight requests that weren't there before,
because now there are up to N *pending timers* stacked instead of N *synchronous* calls that
React Query would at least dedupe/cancel via its own query-key changes. The dashboard's "~4x"
volume increase and "no slowness" (each individual request is still fast) is consistent with
more total requests being made, spread out, rather than one request being slow.

## Why names flash and disappear

Each of the three staggered `setText` calls changes the `text` state (and resets `cursor`),
which changes the `useQuery` `queryKey`. React Query treats each distinct key as a distinct
query: when `setText("a")` fires 300ms after the "a" keystroke, the UI briefly shows results
for the single-letter search "a" (a broad match) before `setText("ad")` fires shortly after
and narrows it, then `setText("ada")` narrows it again. The recruiter sees each intermediate
result set flash by as the queued calls resolve in sequence — this is a direct visible
consequence of never cancelling the earlier timers, not a separate React Query bug.

## The fix

```ts
export function debounce<Args extends unknown[]>(fn: (...args: Args) => void, waitMs: number): (...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), waitMs);
  };
}
```

One line added (`clearTimeout`). No change needed to `CandidateSearch.tsx` — it was already
calling `applyText` correctly; the bug was entirely inside `debounce()`.

## Regression test

`apps/web/src/debounce.test.ts` (already on the incident branch) uses `vi.useFakeTimers()`
and asserts that three calls inside the debounce window collapse to exactly one call with the
final value: `expect(calls).toEqual(["ada"])`. Against the buggy code this fails with
`calls === ["a", "ad", "ada"]`; against the fix it passes. No jsdom/testing-library required —
this is a pure-function test, consistent with the rest of `apps/web/src`'s existing test
style (`careers.test.ts`, `jobs.test.ts`, etc., none of which render JSX).

## A senior's diagnostic path (if you didn't have the diff)

1. Correlate the volume spike's *start time* with the deploy log — "debounce search input"
   shipped the same day. Read the diff first, not the whole file.
2. Read `debounce.ts` in isolation and ask: "what does this function guarantee?" It promises
   delay; it does not promise cancellation-of-previous-calls, which is the actual definition of
   debouncing. A five-second code read finds this without needing to run anything.
3. Confirm in the browser: type quickly in candidate search with the Network tab open, count
   requests fired per burst of typing versus expected (should be 1).
4. Corroborate with the recruiter's "flashing results" report — that's a second, independent
   symptom pointing at the same root cause, which is good evidence you've found the real bug
   and not just a coincidental deploy-timing correlation.

## Model postmortem (abbreviated)

**Impact**: ~4x candidate-search request volume during business hours for one day; no
outage, no data loss, degraded (flickering) UX for recruiters using search.
**Root cause**: `debounce()` never cancels a previously scheduled call.
**Detection**: request-volume alert + user report, ~1 day after deploy.
**Fix**: one-line `clearTimeout` added; verified against `debounce.test.ts`.
**Follow-up actions**: add a lint rule or a comment convention flagging any `setTimeout`
assigned to a variable without a paired `clearTimeout` nearby; note in code review checklist
to ask "what happens on the *second* call?" for any utility named debounce/throttle.
