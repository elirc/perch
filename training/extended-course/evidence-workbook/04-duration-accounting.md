# 4. Account for completed stage intervals

[completedStageDurations](../../../packages/shared/src/reporting.ts) groups activities by application, sorts each group by occurredAt text using localeCompare, and computes elapsed milliseconds between adjacent events. It attributes each interval to the earlier event's toStageId. The final event has no following event and therefore contributes no completed interval.

## A repeated-visit fixture

Application A enters Applied at 09:00 UTC, Screen at 10:00, Offer at 12:00, Screen again at 13:00 and Hired at 13:30. Use one day and uniformly formatted UTC timestamps. Its completed durations are Applied sixty minutes, Screen one hundred twenty minutes, Offer sixty minutes and Screen another thirty minutes. Hired is open and contributes no duration.

Application B enters Applied at 09:00 and Screen at 09:15. It contributes fifteen minutes to Applied and no completed Screen duration. Application C has only one event entering Offer at noon, so it contributes no completed interval. A single activity says where the application arrived, not how long a completed visit lasted.

The combined arrays contain Applied values sixty and fifteen minutes, Screen values one hundred twenty and thirty minutes, and Offer sixty minutes. Convert these to milliseconds for comparison with the function. Be careful not to multiply a value already expressed in milliseconds a second time.

## Visits are not unique applications

Screen has two completed intervals, both from application A. Counting array entries as unique candidates would be incorrect. If a report wants average total Screen time per application, it must first sum repeated visits within each application and decide how to handle open visits. The current output does not preserve application IDs alongside its duration values.

Similarly, an application that skips a stage contributes no interval for that stage. The helper does not infer time spent in stages that were never represented by an event. A duration of zero and no duration observation are different facts and should not be merged silently.

## Aggregation changes the question

The mean completed Applied interval is 37.5 minutes. The mean Screen interval is seventy-five minutes. Offer has a single sixty-minute interval. The average of those three stage means is 57.5 minutes. Pooling all five intervals instead produces 285 divided by five, or fifty-seven minutes.

Neither average is universally correct. They answer different weighting questions. A stage-weighted average gives each stage equal influence; a pooled interval average gives each completed visit equal influence. A candidate-weighted metric would require another grouping. State the unit of observation beside the number.

## Text ordering and actual instants

The function sorts timestamp strings, then subtracts parsed instants. Uniform UTC strings in the fixture make those orders agree. Mixed offsets can break that assumption. Consider an Applied event at 10:00 with offset plus two hours, which is 08:00 UTC, and a Screen event at 09:00 UTC. Chronologically Applied comes first, but text ordering can put the 09:00 string before the 10:00 string.

In the deliberately mixed-offset fixture, the helper can attribute a negative one-hour interval to Screen. This is a direct-helper characterization to test with the supplied runner. It does not prove that the normal API accepts mixed timestamp representations; the application may create normalized timestamps before calling the helper. Inspect that boundary separately.

Invalid date text is another distinct case. JavaScript date parsing can yield a nonfinite result, and the helper contains no explicit validation branch for it. A stronger report contract should validate timestamps or expose invalid evidence, but do not assume such validation is already present in this pure function.

## Equal timestamps and event identity

Two events at the same timestamp produce a zero interval between adjacent entries. The helper has no explicit secondary event-ID sort. If the order of tied events matters to stage attribution, define a stable event sequence or tie policy at the data boundary. Merely knowing elapsed time is zero does not settle which state transition should be considered first.

## Exercises

D1: list every completed interval in minutes and milliseconds, then calculate stage means and the two overall averages. Explain why the open Hired, Screen and Offer visits are absent.

D2: predict the mixed-offset result and name the assumption required for text sorting to match chronological sorting. Propose a test for the normal event-generation boundary.

D3: design a per-application total-time report with repeated visits and open-stage handling. Explain what information must be retained beyond the current arrays of numbers. Keep the proposed aggregation separate from the existing helper's behavior.

[Workbook index](README.md) · [Worked answers](answers.md)
