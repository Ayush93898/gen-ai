# PrepWise performance optimization notes

## Measured query-plan issues

Before changing application logic, read-only MongoDB `explain("executionStats")` against the confirmed disposable fixture showed:

| Query | Baseline plan | Documents examined | Keys examined |
|---|---|---:|---:|
| Blacklist token equality lookup | `COLLSCAN` | 529 | 0 |
| Reports by owner, newest first | `SORT`, `COLLSCAN` | 38 | 0 |

These plans provided evidence for targeted indexes rather than speculative application refactoring.

## Changes applied

1. Added a single-field `{ token: 1 }` index to the blacklist token schema. This supports exact-token lookup during the authentication/revocation check.
2. Added a compound `{ user: 1, createdAt: -1 }` index to the interview report schema. This supports the reports-list query filtered by owner and sorted newest first.

No new dependency, caching layer, infrastructure, or API contract change was introduced.

## Verification and impact

After the changes, explain reported an `EXPRESS_IXSCAN` for the blacklist lookup and `FETCH`/`IXSCAN` for the reports-list query. The same 20-report fixture was returned using 20 documents and 20 index keys rather than a collection scan. The absent-token lookup examined zero documents and zero keys.

These query-plan improvements did not translate into a measured overall HTTP improvement in the 50-VU retest:

- Average latency: 255.67 ms baseline, 256.74 ms retest (0.42% slower).
- p95 latency: 689.43 ms baseline, 716.06 ms retest (3.86% slower).
- p99 latency: 805.17 ms baseline, 825.90 ms retest (2.57% slower).
- Throughput: 69.86 baseline, 69.15 requests/s retest (1.02% lower).
- HTTP failures: 0 in both runs.

The tests used a small synthetic dataset and a remote managed MongoDB service; database CPU, connection-pool wait, network timing, and slow-query logs were not captured. The report-list endpoint was still the slowest at 50 VUs (794.76 ms p95 after the change). Therefore, no additional optimization is justified by this benchmark alone. The result should be treated as an inconclusive end-to-end latency change, not a claimed performance gain or confirmed regression.

## Resource observations

Post-index local Node sampling at 50 mixed-read VUs recorded 0.86% average process CPU (normalized across logical processors), 160.92 MB peak working set, and 200.50 MB peak private memory. The API remained healthy and the k6 checks passed at each stage. Baseline resource samples did not include 50 VUs or login stages, so a before/after resource comparison is unavailable.

## Recommended next measurement

If deeper tuning is needed, repeat at a larger but still safe synthetic report volume and collect MongoDB Atlas/managed-cluster metrics for query latency, CPU, and connection-pool pressure. Keep the same workload and test environment when comparing. Do not use the single live Groq request (2.308 seconds) as an AI latency benchmark; it was only a one-call functional check.

## Test boundaries

The progressive tests covered 1/5/10/25/50 VU mixed reads and 1/5/10 VU logins, each for 30 seconds. No stress test above 50 VUs, spike test, soak test, or AI load test was run. One explicitly authorized low-concurrency Groq-backed answer-feedback call succeeded; report generation, ATS generation, and other AI calls were not load-tested.
