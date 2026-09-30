# Capacity, bottlenecks, and growth decisions

All numbers here are **hypothetical exercise inputs**, not observed traffic, a benchmark, a production capacity claim, or a vendor quote. Units and boundaries are part of the calculation. The [machine-readable worksheet](capacity.json) is checked by the shared offline calculator.

| Question | Assumptions | Calculation | Worked result |
|---|---|---|---|
| Recruiter/public read exercise | active=900, readsPerMinute=4 | active × readsPerMinute / 60 | 60 requests/s |
| Origin reads if 80 percent of eligible public reads hit cache | readsPerSecond=60, hitRate=0.8 | readsPerSecond × (1 − hitRate) | 12 requests/s |
| Drain 1800 receipt intents while new work continues | backlog=1800, arrivalsPerSecond=5, workers=4, secondsPerJob=0.5 | backlog / (workers / secondsPerJob − arrivalsPerSecond) | 600 seconds |

## What these results imply—and what they do not

The cache calculation applies only to responses explicitly safe to share; it is not permission to cache private recruiter output publicly. Four ideal workers at half a second each process8 jobs/s; with5 new arrivals/s, only3 jobs/s reduce the backlog. Delivery quotas, retries, and variable service time can lengthen the ten-minute estimate.

**Recruiter/public read exercise:** Counts the stated active population at the stated rate; not daily active users automatically acting simultaneously.

**Origin reads if 80 percent of eligible public reads hit cache:** Applies only to cache-eligible reads under a representative hit rate. Cold caches and private responses need separate cases.

**Drain 1800 receipt intents while new work continues:** Requires positive net drain capacity and ideal independent workers. If service rate is not above arrivals, no finite drain time is returned.

## A second pass: remove the comfortable assumption

Choose the busiest tenant, world, route, event, or job represented by this design. Concentrate a substantial fraction of traffic there while leaving the aggregate rate unchanged. Explain whether the bottleneck becomes one row, one ordered stream, one subscription fanout, or a downstream quota. Aggregate averages can conceal that skew.

Now consider a cold cache, a worker restart, or a provider slowdown, whichever is relevant. Recalculate the request or drain rate using the same units. For a queue, if service capacity is equal to or below ongoing arrivals, an initial backlog has no positive drain rate under the model. Returning zero seconds would be a false result; the worksheet calculator uses null for that condition.

## Choose an intervention with a falsifiable trigger

Start with bounded queries, connection/concurrency budgets, and the actual dominant cost. Add caching only for eligible representations. Add workers only when downstream capacity and the ordering/ownership contract permit parallelism. Add a separate read projection or index only with an update, replay, and deletion story.

If proposing partitioning, name the partition key and the operations that cross it. If proposing replicas, identify reads allowed to be stale and the read-after-write behavior. If proposing admission control, explain the user outcome and fairness policy. These choices should preserve the invariant rather than merely move overloaded work out of view.

## Run the arithmetic checks

From the central system-design folder:

```powershell
node --test tools/check-capacity.mjs
```

The checks compare thirty hand-specified worksheet results and additional calculator boundary cases. They validate arithmetic and model preconditions only. They do not measure this application's performance. Keep load-test plans and actual measured evidence separate from these worked numbers.
