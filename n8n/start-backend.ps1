$ErrorActionPreference = "Stop"

$ProjectDir = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectDir

# Ensure Docker CLI is on PATH even if launched from a fresh shell
$DockerBin = "C:\Program Files\Docker\Docker\resources\bin"
if ((Test-Path $DockerBin) -and ($env:PATH -notlike "*$DockerBin*")) {
    $env:PATH = "$DockerBin;$env:PATH"
}

$DockerDesktopExe = "C:\Program Files\Docker\Docker\Docker Desktop.exe"

Write-Host "=== EduGenie Backend Launcher ===" -ForegroundColor Cyan

# 1. Start Docker Desktop if the engine is not already running
$engineReady = $false
try {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) { $engineReady = $true }
} catch {}

if (-not $engineReady) {
    if (-not (Test-Path $DockerDesktopExe)) {
        Write-Host "Docker Desktop was not found at: $DockerDesktopExe" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }

    Write-Host "Starting Docker Desktop..." -ForegroundColor Yellow
    Start-Process -FilePath $DockerDesktopExe

    $maxWaitSeconds = 180
    $elapsed = 0
    while ($elapsed -lt $maxWaitSeconds) {
        Start-Sleep -Seconds 3
        $elapsed += 3
        try {
            docker info *> $null
            if ($LASTEXITCODE -eq 0) {
                $engineReady = $true
                break
            }
        } catch {}
        Write-Host "Waiting for Docker Engine... (${elapsed}s)" -ForegroundColor DarkGray
    }

    if (-not $engineReady) {
        Write-Host "Timed out waiting for Docker Engine after ${maxWaitSeconds}s." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host "Docker Engine is running." -ForegroundColor Green

# 2. Choose tunnel profile automatically based on .env.docker (falls back to quick-tunnel)
$envFile = Join-Path $ProjectDir ".env.docker"
$profile = "quick-tunnel"
$useEnvFile = $false

if (Test-Path $envFile) {
    $envContent = Get-Content $envFile -Raw
    if ($envContent -match '(?m)^CLOUDFLARE_TUNNEL_TOKEN=\S+') {
        $profile = "tunnel"
        $useEnvFile = $true
    } elseif ($envContent -match '(?m)^NGROK_AUTHTOKEN=\S+') {
        $profile = "ngrok"
        $useEnvFile = $true
    }
}

Write-Host "Starting n8n + tunnel (profile: $profile)..." -ForegroundColor Yellow
if ($useEnvFile) {
    docker compose --env-file $envFile --profile $profile up -d
} else {
    docker compose --profile $profile up -d
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to start Docker Compose services." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# 3. Wait for n8n healthz
$n8nReady = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://localhost:5678/healthz" -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) {
            $n8nReady = $true
            break
        }
    } catch {}
    Start-Sleep -Seconds 2
}

if ($n8nReady) {
    Write-Host "n8n is ready at http://localhost:5678" -ForegroundColor Green
} else {
    Write-Host "n8n container started, still initializing at http://localhost:5678" -ForegroundColor Yellow
}

# 4. Show active Quick Tunnel URL and warn if vercel.json differs
if ($profile -eq "quick-tunnel") {
    Start-Sleep -Seconds 2
    $logs = docker compose logs --tail 60 cloudflared-quick 2>&1 | Out-String
    $matches = [regex]::Matches($logs, 'https://[a-z0-9-]+\.trycloudflare\.com')
    if ($matches.Count -gt 0) {
        $tunnelUrl = $matches[$matches.Count - 1].Value
        Write-Host "Public Tunnel URL: $tunnelUrl" -ForegroundColor Cyan

        $vercelFile = Join-Path $ProjectDir "vercel.json"
        if (Test-Path $vercelFile) {
            $vercelJson = Get-Content $vercelFile -Raw
            if ($vercelJson -match [regex]::Escape($tunnelUrl)) {
                Write-Host "vercel.json already matches this tunnel URL." -ForegroundColor Green
            } else {
                Write-Host "NOTE: Quick Tunnel generated a new URL. Update vercel.json destination to:" -ForegroundColor Yellow
                Write-Host "  $tunnelUrl/webhook/AI_agent" -ForegroundColor White
                Write-Host "Then commit & push so Vercel uses the new URL (or configure a permanent tunnel in .env.docker)." -ForegroundColor Yellow
            }
        }
    }
}

Write-Host ""
Write-Host "Docker Desktop and n8n are running in the background." -ForegroundColor Green
Read-Host "Press Enter to close this window"
