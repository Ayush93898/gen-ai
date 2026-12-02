# PrepWise post-index performance retest

## Environment and scope

- Captured after adding the two schema indexes described in [`optimization-notes.md`](./optimization-notes.md).
- Backend: local Express API, run under Node v24.23.0.
- Load generator: Grafana k6 v2.4.0.
- Database: user-confirmed disposable test database on a remote managed MongoDB cluster.
- Fixture: one synthetic account, 20 synthetic reports, and 500 synthetic revoked-token rows.
- Profiles: the same 30-second mixed read journeys at 1, 5, 10, 25, and 50 VUs and login tests at 1, 5, and 10 VUs as the baseline.
- VUs are virtual clients, not actual users. Each mixed journey calls session, reports list, report detail, and health; request totals include the setup login.
- All checks passed and observed HTTP error rate was 0% at every tested level. The API remained healthy after each stage.
- Raw summaries and process samples are in [`raw/`](./raw/). Setup JWTs in the raw k6 summaries are redacted.

## Mixed read profile

Latency values are milliseconds. Requests/s is the measured total HTTP request rate, including the one setup login.

| VUs | Duration | Requests | Successful | Failed | Error rate | Avg | p50 | p90 | p95 | p99 | Requests/s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 s | 61 | 61 | 0 | 0.00% | 84.42 | 80.85 | 134.27 | 176.62 | 367.01 | 1.94 |
| 5 | 30 s | 301 | 301 | 0 | 0.00% | 70.90 | 78.01 | 119.59 | 126.00 | 148.18 | 9.80 |
| 10 | 30 s | 593 | 593 | 0 | 0.00% | 84.74 | 77.25 | 122.94 | 153.55 | 460.56 | 19.00 |
| 25 | 30 s | 1,401 | 1,401 | 0 | 0.00% | 105.79 | 78.93 | 248.50 | 361.29 | 555.58 | 44.84 |
| 50 | 30 s | 2,241 | 2,241 | 0 | 0.00% | 256.74 | 98.28 | 667.44 | 716.06 | 825.90 | 69.15 |

### Per-endpoint p95

| VUs | Session | Reports list | Report detail | Health |
|---:|---:|---:|---:|---:|
| 1 | 92.69 | 239.86 | 168.83 | 1.82 |
| 5 | 99.38 | 140.95 | 89.52 | 1.13 |
| 10 | 365.35 | 155.28 | 88.28 | 1.46 |
| 25 | 159.89 | 374.76 | 411.93 | 1.57 |
| 50 | 435.05 | 794.76 | 696.89 | 1.21 |

At 50 VUs, the reports list had the highest measured p95, followed by report detail and session validation. Health remained below 2 ms p95.

## Login profile

| VUs | Duration | Requests | Successful | Failed | Error rate | Avg | p50 | p95 | p99 | Requests/s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 s | 27 | 27 | 0 | 0.00% | 118.92 | 117.53 | 132.69 | 136.83 | 0.89 |
| 5 | 30 s | 133 | 133 | 0 | 0.00% | 154.83 | 125.72 | 363.49 | 454.40 | 4.28 |
| 10 | 30 s | 250 | 250 | 0 | 0.00% | 220.56 | 170.70 | 680.53 | 821.31 | 8.04 |

## Single AI check

One explicitly authorized live Groq-backed answer-feedback request was run at 1 VU and 1 iteration. The login and AI checks both passed; the AI endpoint returned HTTP 200. Its one measured endpoint response was 2.308 seconds. A single call is not a latency distribution or capacity benchmark, and there is no before/after AI comparison.

## Database query plans after optimization

Read-only `explain("executionStats")` on the same synthetic fixture reported:

| Query | Winning plan stages | Documents examined | Keys examined |
|---|---|---:|---:|
| Blacklist token equality lookup | `EXPRESS_IXSCAN` | 0 | 0 |
| Reports by owner, newest first | `FETCH`, `IXSCAN` | 20 | 20 |

The report query now uses the compound index and examines only the 20 returned synthetic reports. The absent blacklist-token query used an index scan and examined no documents or keys.

## Node process sampling

The local Node process was sampled during each retest stage. CPU is average process CPU divided by elapsed time and logical processor count; memory values are sampled peaks.

| Profile | VUs | Average process CPU | Peak working set | Peak private memory |
|---|---:|---:|---:|---:|
| Mixed read | 1 | 0.10% | 109.91 MB | 147.52 MB |
| Mixed read | 5 | 0.21% | 125.89 MB | 167.02 MB |
| Mixed read | 10 | 0.41% | 142.73 MB | 186.78 MB |
| Mixed read | 25 | 0.82% | 151.52 MB | 191.24 MB |
| Mixed read | 50 | 0.86% | 160.92 MB | 200.50 MB |
| Login | 1 | 0.47% | 160.21 MB | 198.95 MB |
| Login | 5 | 2.22% | 124.65 MB | 164.63 MB |
| Login | 10 | 3.64% | 133.45 MB | 176.12 MB |

No MongoDB profiler was enabled; managed-cluster CPU, connection-pool wait, and slow-query telemetry were unavailable.

## Test boundaries

The highest tested stage was 50 VUs for 30 seconds; it completed without observed HTTP errors or a failed post-stage health check. This is the maximum tested load, not a proven capacity ceiling. Stress beyond 50 VUs, spike testing, and soak testing were not run. The fixture is small and synthetic, so these results do not establish production capacity.
