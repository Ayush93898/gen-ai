# PrepWise performance tests

These k6 scripts target non-AI health, authentication, session, and report-read endpoints. They require a disposable database and a synthetic account. Do not run them against production.

## Safety requirements

- Start the backend with a supported Node version from `Backend/package.json` (22.17+, 24.x, or 26+).
- Set `PERF_TEST_DATABASE_ISOLATED=true` only after confirming the configured Mongo database contains no production data.
- For a remote disposable Mongo database, also set `PERF_REMOTE_DATABASE_CONFIRMED=true`.
- Keep `PERF_TEST_EMAIL` and `PERF_TEST_PASSWORD` in the current shell only; do not commit them or print them.
- `BASE_URL` defaults to `http://localhost:3000`. Remote HTTP targets require `PERF_REMOTE_TARGET_CONFIRMED=true`.
- Fixture cleanup deletes only the synthetic account named by the generated `PERF_TEST_EMAIL` and that account's reports.
- The AI script is deliberately limited to one VU and one iteration. It makes one real Groq evaluation call and may incur provider usage.

## Create a synthetic fixture

In PowerShell, create a unique email and password without displaying either:

```powershell
$hex = [guid]::NewGuid().ToString("N").Substring(0, 12)
$env:PERF_TEST_EMAIL = "perfqa-$hex@example.test"
$env:PERF_TEST_PASSWORD = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
$env:PERF_TEST_DATABASE_ISOLATED = "true"
$env:PERF_REMOTE_DATABASE_CONFIRMED = "true" # only when the configured test DB is remote
$fixture = npx --yes node@24 .\performance-tests\fixture.cjs seed | ConvertFrom-Json
$env:PERF_REPORT_ID = $fixture.reportId
```

If the backend is already running, it must use the same `Backend/.env` test database and a supported Node runtime.

Capture pre-optimization query plans (read-only):

```powershell
npx --yes node@24 .\performance-tests\fixture.cjs explain
```

## Run a progressive non-AI test

Run one VU first, inspect the service and database, then increase only if stable:

```powershell
$env:BASE_URL = "http://localhost:3000"
$env:VUS = "1"
$env:DURATION = "30s"
k6 run .\performance-tests\k6\health.js
k6 run .\performance-tests\k6\login.js
k6 run .\performance-tests\k6\session.js
k6 run .\performance-tests\k6\reports.js
k6 run .\performance-tests\k6\report-detail.js
k6 run .\performance-tests\k6\read-api.js
```

Use `read-api.js` for the progressive mixed read profile: it checks session, reports list (the dashboard's data source), individual report, and health. The runner executes this profile at 1, 5, 10, 25, and 50 VUs, then login at 1, 5, and 10 VUs. It stops on k6 check failure or a failed post-stage health check, and captures per-stage k6 summaries plus Node CPU/RSS samples when the API is local.

```powershell
.\performance-tests\run-progressive.ps1 -Phase baseline -Duration 30s
```

Preserve k6 summary output for every run; do not compare runs with different profiles.

The dashboard currently derives its summary from `GET /api/interview/`; there is no separate dashboard API. Report generation, ATS generation, and answer feedback are excluded from normal load because they call Groq or generate PDFs.

## Optional one-call AI check

Only run this if live Groq usage has been explicitly approved:

```powershell
k6 run .\performance-tests\k6\ai-feedback-once.js
```

This is a single low-concurrency request, not an AI capacity benchmark.

## Cleanup

After collecting results, remove the synthetic user and its reports:

```powershell
npx --yes node@24 .\performance-tests\fixture.cjs cleanup
Remove-Item Env:PERF_TEST_EMAIL, Env:PERF_TEST_PASSWORD, Env:PERF_REPORT_ID -ErrorAction SilentlyContinue
```

Do not run cleanup unless the current environment is still confirmed to be the disposable test database.
