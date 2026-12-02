# PrepWise performance baseline

## Environment and scope

- Captured before adding the two query indexes described in `optimization-notes.md`.
- Backend: local Express API, run under Node v24.23.0.
- Load generator: Grafana k6 v2.4.0.
- Database: user-confirmed disposable test database on a remote managed MongoDB cluster.
- Fixture: one synthetic account, 20 synthetic reports, and 500 synthetic revoked-token rows. No production user data was used intentionally.
- Profiles: 30-second mixed read journeys at 1, 5, 10, 25, and 50 VUs; separate login tests at 1, 5, and 10 VUs. Each VU is a virtual client, not a real person.
- The mixed journey calls session, reports list (dashboard data source), individual report, and health. It performs one setup login; overall HTTP totals include that setup request.
- All k6 checks passed at each stage; observed HTTP error rate was 0%.

Raw k6 summaries and process samples are in [`raw/`](./raw/).

## Mixed read profile

Latency values are milliseconds. Requests/s is the measured total HTTP request rate, including the one setup login.

| VUs | Duration | Requests | Successful | Failed | Error rate | Avg | p50 | p90 | p95 | p99 | Requests/s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 s | 61 | 61 | 0 | 0.00% | 70.38 | 75.96 | 120.72 | 123.65 | 135.40 | 1.99 |
| 5 | 30 s | 301 | 301 | 0 | 0.00% | 70.44 | 77.01 | 121.42 | 126.30 | 140.26 | 9.80 |
| 10 | 30 s | 601 | 601 | 0 | 0.00% | 76.34 | 75.65 | 119.03 | 149.07 | 345.71 | 19.15 |
| 25 | 30 s | 1,409 | 1,409 | 0 | 0.00% | 98.54 | 78.85 | 207.23 | 350.08 | 409.89 | 43.91 |
| 50 | 30 s | 2,237 | 2,237 | 0 | 0.00% | 255.67 | 110.43 | 655.54 | 689.43 | 805.17 | 69.86 |

### Per-endpoint p95

| VUs | Session | Reports list | Report detail | Health |
|---:|---:|---:|---:|---:|
| 1 | 93.24 | 134.02 | 85.09 | 1.18 |
| 5 | 92.28 | 134.39 | 85.36 | 1.44 |
| 10 | 108.59 | 164.02 | 330.96 | 1.33 |
| 25 | 173.36 | 350.99 | 373.02 | 1.97 |
| 50 | 654.16 | 718.19 | 702.88 | 2.51 |

At 50 VUs, the reports list had the highest measured p95; session and report detail also rose sharply. Health stayed below 3 ms p95.

## Login profile

| VUs | Duration | Requests | Successful | Failed | Error rate | Avg | p50 | p95 | p99 | Requests/s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 s | 27 | 27 | 0 | 0.00% | 126.84 | 114.74 | 131.47 | 341.38 | 0.89 |
| 5 | 30 s | 134 | 134 | 0 | 0.00% | 141.39 | 117.29 | 337.40 | 438.28 | 4.33 |
| 10 | 30 s | 257 | 257 | 0 | 0.00% | 190.92 | 160.65 | 506.17 | 635.10 | 8.25 |

## Database query plans before optimization

Read-only `explain("executionStats")` on the synthetic fixture reported:

| Query | Winning plan stages | Documents examined | Keys examined |
|---|---|---:|---:|
| Blacklist token equality lookup | `LIMIT`, `COLLSCAN` | 529 | 0 |
| Reports by owner, newest first | `SORT`, `COLLSCAN` | 38 | 0 |

These are observed scans, not proof that they alone caused the latency increase. The same workloads will be rerun after indexing.

## Node process sampling

The runner captured one-second process samples through the 25-VU read stage. The 50-VU sample and login-stage samples were not present in the saved CSVs, so no CPU or memory claim is made for those stages.

| Read-profile VUs | Average process CPU across logical processors | Peak working set | Peak private memory |
|---:|---:|---:|---:|
| 1 | 0.06% | 110.55 MB | 148.48 MB |
| 5 | 0.28% | 126.68 MB | 182.73 MB |
| 10 | 0.40% | 142.70 MB | 187.21 MB |
| 25 | 0.78% | 151.14 MB | 191.20 MB |

No Mongo profiler was enabled; MongoDB internal CPU, pool wait, and slow-query telemetry were not available from this test harness.
