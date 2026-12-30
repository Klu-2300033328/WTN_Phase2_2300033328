# BookNest Microservices Launcher (Windows PowerShell)
# Usage:
#   $env:DB_PASSWORD = "<YOUR_MYSQL_PASSWORD>"
#   $env:JWT_SECRET  = "<32+_CHAR_SECRET>"   # optional if saved in User env
#   powershell -ExecutionPolicy Bypass -File .\start-all-windows.ps1

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# Inherit env vars from current session first, then User/Machine scope (never hardcoded or printed)
function Import-EnvVar([string]$name) {
  $current = [Environment]::GetEnvironmentVariable($name, "Process")
  if (-not $current) {
    $fallback = [Environment]::GetEnvironmentVariable($name, "User")
    if (-not $fallback) {
      $fallback = [Environment]::GetEnvironmentVariable($name, "Machine")
    }
    if ($fallback) {
      [Environment]::SetEnvironmentVariable($name, $fallback, "Process")
    }
  }
}

foreach ($varName in @("JWT_SECRET", "DB_URL", "DB_USER", "DB_PASSWORD", "EUREKA_URL", "KAFKA_ENABLED")) {
  Import-EnvVar $varName
}

$jwtSecret = [Environment]::GetEnvironmentVariable("JWT_SECRET", "Process")
$dbPassword = [Environment]::GetEnvironmentVariable("DB_PASSWORD", "Process")

if (-not $jwtSecret -or $jwtSecret.Length -lt 32) {
  Write-Error "JWT_SECRET must be set (at least 32 characters) in your session or User environment before running this script."
  exit 1
}
if (-not $dbPassword) {
  Write-Warning "DB_PASSWORD is not set in session or User environment. Services connecting to MySQL may fail with Access denied."
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$services = @(
  @{ name = "eureka-server"; dir = "eureka-server"; port = 8761; main = "com.booknest.eureka.EurekaServerApplication" },
  @{ name = "auth-service"; dir = "auth-service"; port = 8081; main = "com.booknest.auth.AuthServiceApplication" },
  @{ name = "user-service"; dir = "user-service"; port = 8082; main = "com.booknest.user.UserServiceApplication" },
  @{ name = "book-service"; dir = "book-service"; port = 8083; main = "com.booknest.book.BookServiceApplication" },
  @{ name = "issue-service"; dir = "issue-service"; port = 8084; main = "com.booknest.issue.IssueServiceApplication" },
  @{ name = "fine-service"; dir = "fine-service"; port = 8085; main = "com.booknest.fine.FineServiceApplication" },
  @{ name = "reservation-service"; dir = "reservation-service"; port = 8086; main = "com.booknest.reservation.ReservationServiceApplication" },
  @{ name = "api-gateway"; dir = "api-gateway"; port = 8080; main = "com.booknest.gateway.ApiGatewayApplication" }
)

function Get-PortOwner([int]$port) {
  $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $conn) { return $null }
  $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $($conn.OwningProcess)" -ErrorAction SilentlyContinue
  $cmdLine = if ($proc -and $proc.CommandLine) { $proc.CommandLine } else { "" }
  $procName = if ($proc -and $proc.Name) { $proc.Name } else { "unknown" }
  return @{ pid = $conn.OwningProcess; name = $procName; cmd = $cmdLine }
}

function Test-ServiceRunning($svc) {
  $all = Get-CimInstance Win32_Process -Filter "Name = 'java.exe'" -ErrorAction SilentlyContinue
  foreach ($p in $all) {
    if ($p.CommandLine -and $p.CommandLine -like "*$($svc.main)*") {
      return $p.ProcessId
    }
  }
  return $null
}

function Start-ServiceWindow($svc) {
  $serviceDir = Join-Path $root $svc.dir
  $pomPath = Join-Path $serviceDir "pom.xml"
  if (-not (Test-Path -LiteralPath $pomPath)) {
    Write-Warning "[ERROR] POM file not found: $pomPath"
    return $false
  }

  # Guard 1: Check if the port is already occupied
  $owner = Get-PortOwner $svc.port
  if ($owner) {
    if ($owner.cmd -like "*$($svc.main)*") {
      Write-Host "[SKIP] $($svc.name) is already running on port $($svc.port) (PID $($owner.pid))." -ForegroundColor Yellow
      return $true
    }
    else {
      Write-Warning "[CONFLICT] Port $($svc.port) needed by $($svc.name) is already in use by PID $($owner.pid) ($($owner.name)). Stop it first before launching $($svc.name)."
      return $false
    }
  }

  # Guard 2: Check if the same service JVM is already starting up (before port binds)
  $existingPid = Test-ServiceRunning $svc
  if ($existingPid) {
    Write-Host "[SKIP] $($svc.name) is already starting/running (PID $existingPid)." -ForegroundColor Yellow
    return $true
  }

  # Pass -WorkingDirectory so paths with spaces never break `mvn -f` quoting in Start-Process
  $title = "BookNest - $($svc.name) (:$($svc.port))"
  $psCommand = "`$Host.UI.RawUI.WindowTitle = '$title'; Write-Host 'Starting $title...'; mvn -f .\pom.xml spring-boot:run"

  Start-Process -FilePath "powershell.exe" `
    -WorkingDirectory $serviceDir `
    -ArgumentList @("-NoExit", "-Command", $psCommand) | Out-Null

  Write-Host "[START] $($svc.name) (:$($svc.port))" -ForegroundColor Green
  return $true
}

function Wait-ForPort([int]$port, [string]$label, [int]$timeoutSec = 60) {
  Write-Host "Waiting up to ${timeoutSec}s for $label on port $port..."
  for ($i = 0; $i -lt $timeoutSec; $i++) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
      Write-Host "[UP] $label is listening on port $port." -ForegroundColor Cyan
      return $true
    }
    Start-Sleep -Seconds 1
  }
  Write-Warning "[TIMEOUT] $label did not open port $port within ${timeoutSec}s."
  return $false
}

# 1. Start Eureka Server first and wait until it listens on :8761
$eureka = $services[0]
$eurekaLaunched = Start-ServiceWindow $eureka
if (-not $eurekaLaunched) {
  Write-Warning "Eureka Server was not started due to conflict/error; aborting launch."
  exit 1
}
$eurekaReady = Wait-ForPort $eureka.port $eureka.name 60
if (-not $eurekaReady) {
  Write-Warning "Eureka Server did not start in time; check its PowerShell window for errors."
}

# 2. Start the 6 domain microservices
$conflicts = 0
$started = @()
foreach ($svc in $services[1..6]) {
  if (Start-ServiceWindow $svc) {
    $started += $svc
  }
  else {
    $conflicts++
  }
}

# 3. Start API Gateway
if (Start-ServiceWindow $services[7]) {
  $started += $services[7]
}
else {
  $conflicts++
}

# 4. Wait briefly for launched services to bind and report status
if ($started.Count -gt 0) {
  Write-Host ""
  Write-Host "Waiting for microservices and API Gateway to initialize..."
  foreach ($svc in $started) {
    $owner = Get-PortOwner $svc.port
    if ($owner -and $owner.cmd -like "*$($svc.main)*") { continue }
    Wait-ForPort $svc.port $svc.name 60 | Out-Null
  }
}

Write-Host ""
Write-Host "=== BookNest Service Summary ===" -ForegroundColor Cyan
foreach ($svc in $services) {
  $owner = Get-PortOwner $svc.port
  if ($owner -and $owner.cmd -like "*$($svc.main)*") {
    Write-Host ("  [UP]       {0,-20} :{1} (PID {2})" -f $svc.name, $svc.port, $owner.pid) -ForegroundColor Green
  }
  elseif ($owner) {
    Write-Host ("  [CONFLICT] {0,-20} :{1} occupied by PID {2} ({3})" -f $svc.name, $svc.port, $owner.pid, $owner.name) -ForegroundColor Red
  }
  else {
    Write-Host ("  [DOWN]     {0,-20} :{1} (check its window)" -f $svc.name, $svc.port) -ForegroundColor Red
  }
}

Write-Host ""
Write-Host "Eureka Dashboard: http://localhost:8761"
Write-Host "API Gateway:      http://localhost:8080"
Write-Host "Note: Wait ~30s after API Gateway starts for its Eureka LoadBalancer cache to refresh."
if ($conflicts -gt 0) {
  exit 1
}
