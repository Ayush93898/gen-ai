param(
  [ValidateSet("baseline", "optimized")]
  [string]$Phase = "baseline",
  [string]$Duration = "30s"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$testEnvPath = Join-Path $PSScriptRoot ".env"
$reportsPath = Join-Path $root "performance-reports"
$rawPath = Join-Path $reportsPath "raw"
$k6 = "C:\Program Files\k6\k6.exe"

if (!(Test-Path $testEnvPath)) {
  throw "Missing ignored performance-tests\.env fixture file."
}
if (!(Test-Path $k6)) {
  $command = Get-Command k6 -ErrorAction SilentlyContinue
  if (!$command) {
    throw "Grafana k6 is not installed."
  }
  $k6 = $command.Source
}

$testVariables = @{}
foreach ($line in Get-Content $testEnvPath) {
  if ($line -match "^([^=]+)=(.*)$") {
    $testVariables[$matches[1]] = $matches[2]
  }
} 
foreach ($required in @(
  "PERF_TEST_EMAIL",
  "PERF_TEST_PASSWORD",
  "PERF_REPORT_ID",
  "PERF_TEST_DATABASE_ISOLATED"
)) {
  if (!$testVariables.ContainsKey($required) -or !$testVariables[$required]) {
    throw "Required synthetic test variable is missing: $required"
  }
}
if ($testVariables.PERF_TEST_DATABASE_ISOLATED -ne "true") {
  throw "Refusing to run without PERF_TEST_DATABASE_ISOLATED=true."
}

New-Item -ItemType Directory -Force -Path $rawPath | Out-Null
$baseUrl = if ($testVariables.BASE_URL) { $testVariables.BASE_URL } else { "http://localhost:3000" }
$baseUrl = $baseUrl.TrimEnd("/")
$listener = Get-NetTCPConnection -State Listen -LocalPort ([Uri]$baseUrl).Port -ErrorAction SilentlyContinue |
  Select-Object -First 1
$serverProcessId = if ($listener) { $listener.OwningProcess } else { $null }
$hostRows = @()

function Invoke-Profile {
  param(
    [string]$Script,
    [int]$Vus,
    [string]$Label
  )

  $summaryPath = Join-Path $rawPath "$Phase-$Label-$Vus-vus.json"
  $samplePath = Join-Path $rawPath "$Phase-host-$Label-$Vus-vus.csv"
  $stopPath = Join-Path $env:TEMP "prepwise-perf-monitor-$PID-$Label-$Vus.stop"
  Remove-Item $stopPath -Force -ErrorAction SilentlyContinue
  $monitor = $null

  if ($serverProcessId) {
    $monitor = Start-Job -ArgumentList $serverProcessId, $stopPath -ScriptBlock {
      param($targetProcessId, $monitorStopPath)
      while (!(Test-Path -LiteralPath $monitorStopPath)) {
        $process = Get-Process -Id $targetProcessId -ErrorAction SilentlyContinue
        if (!$process) { break }
        [pscustomobject]@{
          timestampUtc = [datetime]::UtcNow.ToString("o")
          cpuSeconds = $process.CPU
          workingSetMb = [math]::Round($process.WorkingSet64 / 1MB, 2)
          privateMemoryMb = [math]::Round($process.PrivateMemorySize64 / 1MB, 2)
        }
        Start-Sleep -Seconds 1
      }
    }
    Start-Sleep -Milliseconds 500
  }

  try {
    $arguments = @(
      "run",
      "--quiet",
      "--vus", "$Vus",
      "--duration", $Duration,
      "--summary-trend-stats=avg,min,med,max,p(90),p(95),p(99)",
      "--summary-export", $summaryPath,
      "--env", "PERF_TEST_DATABASE_ISOLATED=true",
      "--env", "PERF_TEST_EMAIL=$($testVariables.PERF_TEST_EMAIL)",
      "--env", "PERF_TEST_PASSWORD=$($testVariables.PERF_TEST_PASSWORD)",
      "--env", "PERF_REPORT_ID=$($testVariables.PERF_REPORT_ID)",
      "--env", "BASE_URL=$baseUrl",
      (Join-Path $PSScriptRoot "k6\$Script")
    )
    if ($testVariables.PERF_REMOTE_TARGET_CONFIRMED -eq "true") {
      $arguments += @("--env", "PERF_REMOTE_TARGET_CONFIRMED=true")
    }

    & $k6 @arguments
    $exitCode = $LASTEXITCODE
  } finally {
    if ($monitor) {
      New-Item -ItemType File -Force -Path $stopPath | Out-Null
      Wait-Job -Job $monitor -Timeout 10 | Out-Null
      $samples = @(Receive-Job -Job $monitor)
      Remove-Job -Job $monitor -Force
      Remove-Item $stopPath -Force -ErrorAction SilentlyContinue
      if ($samples.Count -gt 0) {
        $samples | Export-Csv -NoTypeInformation -Path $samplePath
        if ($samples.Count -gt 1) {
          $elapsed = (
            [datetime]::Parse($samples[-1].timestampUtc) -
            [datetime]::Parse($samples[0].timestampUtc)
          ).TotalSeconds
          $cpuSeconds = [double]$samples[-1].cpuSeconds - [double]$samples[0].cpuSeconds
          $script:hostRows += [pscustomobject]@{
            phase = $Phase
            profile = $Label
            vus = $Vus
            averageProcessCpuPercent = [math]::Round(
              100 * $cpuSeconds / ($elapsed * [Environment]::ProcessorCount),
              2
            )
            peakWorkingSetMb = ($samples | Measure-Object workingSetMb -Maximum).Maximum
            peakPrivateMemoryMb = ($samples | Measure-Object privateMemoryMb -Maximum).Maximum
          }
        }
      }
    }
  }

  if ($exitCode -ne 0) {
    throw "k6 profile $Label at $Vus VUs failed; stopping further load stages."
  }

  try {
    $health = Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/" -TimeoutSec 5
    if ($health.StatusCode -ne 200) {
      throw "Health check returned $($health.StatusCode)."
    }
  } catch {
    throw "Post-stage health check failed; stopping further load stages."
  }
}

foreach ($vus in @(1, 5, 10, 25, 50)) {
  Write-Host "Running $Phase read-api profile at $vus VUs for $Duration."
  Invoke-Profile -Script "read-api.js" -Vus $vus -Label "read-api"
}

foreach ($vus in @(1, 5, 10)) {
  Write-Host "Running $Phase login profile at $vus VUs for $Duration."
  Invoke-Profile -Script "login.js" -Vus $vus -Label "login"
}

if ($script:hostRows.Count -gt 0) {
  $script:hostRows | Export-Csv -NoTypeInformation -Path (Join-Path $rawPath "$Phase-host-summary.csv")
}
