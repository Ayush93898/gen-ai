# PrepWise performance comparison

## Maximum tested mixed-read stage

Both measurements used a 30-second mixed read profile at 50 VUs against the same local API and confirmed disposable test database fixture. Each VU is a virtual client, not a real user. The reported throughput includes the setup login request.

| Metric | Baseline | Post-index retest | Improvement |
|---|---:|---:|---:|
| Requests | 2,237 | 2,241 | — |
| Average latency | 255.67 ms | 256.74 ms | -0.42% (0.42% slower) |
| p50 latency | 110.43 ms | 98.28 ms | 11.00% lower |
| p95 latency | 689.43 ms | 716.06 ms | -3.86% (3.86% slower) |
| p99 latency | 805.17 ms | 825.90 ms | -2.57% (2.57% slower) |
| Throughput | 69.86 req/s | 69.15 req/s | -1.02% |
| Error rate | 0.00% (0/2,237) | 0.00% (0/2,241) | Unchanged; 0 percentage-point change |

For latency, `improvement = ((before - after) / before) * 100`. Throughput improvement is `(after - before) / before * 100`. Negative values indicate a regression. Percentage improvement for error rate is not meaningful when the baseline is zero; both runs observed no HTTP failures.

The report/list and blacklist indexes improved the observed query plans, but the retest did **not** show an overall request-latency or throughput improvement at 50 VUs. Do not interpret the lower p50 alone as an aggregate performance win.

## Mixed-read results at each tested load

| VUs | Baseline avg | Retest avg | Avg change | Baseline p95 | Retest p95 | p95 change | Baseline req/s | Retest req/s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 70.38 ms | 84.42 ms | 19.95% slower | 123.65 ms | 176.62 ms | 42.84% slower | 1.99 | 1.94 |
| 5 | 70.44 ms | 70.90 ms | 0.65% slower | 126.30 ms | 126.00 ms | 0.24% lower | 9.80 | 9.80 |
| 10 | 76.34 ms | 84.74 ms | 11.00% slower | 149.07 ms | 153.55 ms | 3.01% slower | 19.15 | 19.00 |
| 25 | 98.54 ms | 105.79 ms | 7.36% slower | 350.08 ms | 361.29 ms | 3.20% slower | 43.91 | 44.84 |
| 50 | 255.67 ms | 256.74 ms | 0.42% slower | 689.43 ms | 716.06 ms | 3.86% slower | 69.86 | 69.15 |

## Endpoint p95 at 50 VUs

| Endpoint | Baseline | Post-index retest | Latency change |
|---|---:|---:|---:|
| Session validation | 654.16 ms | 435.05 ms | 33.49% lower |
| Reports list | 718.19 ms | 794.76 ms | 10.66% slower |
| Report detail | 702.88 ms | 696.89 ms | 0.85% lower |
| Health | 2.51 ms | 1.21 ms | 51.79% lower |

The reports list remained the slowest endpoint at the highest load and was slower in the retest. Session validation improved in this run, while report detail changed little. Per-endpoint movements vary, and no MongoDB or network telemetry was available to attribute them to a particular subsystem.

## Login comparison

| VUs | Baseline avg | Retest avg | Baseline p95 | Retest p95 | Baseline req/s | Retest req/s |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 126.84 ms | 118.92 ms | 131.47 ms | 132.69 ms | 0.89 | 0.89 |
| 5 | 141.39 ms | 154.83 ms | 337.40 ms | 363.49 ms | 4.33 | 4.28 |
| 10 | 190.92 ms | 220.56 ms | 506.17 ms | 680.53 ms | 8.25 | 8.04 |

The index changes do not target the login path; the higher-load login retest was slower. These short sequential runs have variability and do not support claiming that the indexes caused the latency changes.

## Conclusion

The database access plans improved, but end-to-end HTTP results did not improve overall. At 50 VUs the retest had 0.42% higher average latency, 3.86% higher p95, 2.57% higher p99, and 1.02% lower throughput. These small changes are not enough to establish a causal regression either; repeatable measurements with managed MongoDB telemetry and a more representative dataset are needed before further tuning.
