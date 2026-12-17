<#
.SYNOPSIS
Construit la Webapp et/ou le Desktop Electron Windows du fork MarouaneDev (utilise Node 26 natif Windows si disponible, sinon Docker).

.EXAMPLE
.\scripts\marouanedev\build-marouanedev.ps1 -Target webapp
.\scripts\marouanedev\build-marouanedev.ps1 -Target desktop -DeployDesktop
.\scripts\marouanedev\build-marouanedev.ps1 -Target all -DeployDesktop
#>
[CmdletBinding()]
param(
    [ValidateSet("webapp", "desktop", "tests", "all")]
    [string]$Target = "webapp",
    [switch]$DeployDesktop
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

function Resolve-NativeNode26 {
    $hermesTools = Join-Path $env:LOCALAPPDATA "hermes\tools"
    if (Test-Path $hermesTools) {
        $nodeDir = Get-ChildItem $hermesTools -Directory -Filter "node-26.*" -ErrorAction SilentlyContinue | Select-Object -First 1
        $pnpmDir = Get-ChildItem $hermesTools -Directory -Filter "pnpm-12.*" -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($nodeDir -and $pnpmDir) {
            return @{ NodeDir = $nodeDir.FullName; PnpmDir = $pnpmDir.FullName }
        }
    }
    try {
        $ver = (node -v 2>$null).Trim().TrimStart('v')
        if ([int]($ver.Split('.')[0]) -ge 26) {
            return @{ NodeDir = ""; PnpmDir = "" }
        }
    } catch {}
    return $null
}

function Invoke-InNode26 {
    param([string]$ShellCommand)
    $native = Resolve-NativeNode26
    if ($null -ne $native) {
        $oldPath = $env:PATH
        if ($native.NodeDir) {
            $env:PATH = "$($native.NodeDir);$($native.PnpmDir);$env:PATH"
        }
        Write-Host "[Node 26 natif $(node -v) | pnpm $(pnpm -v)] Execution directe..." -ForegroundColor Cyan
        Push-Location $RepoRoot
        try {
            Invoke-Expression $ShellCommand
            if ($LASTEXITCODE -ne 0) { throw "Commande echouee ($LASTEXITCODE)" }
        } finally {
            Pop-Location
            $env:PATH = $oldPath
        }
        return
    }

    Write-Host "[Node local < 26] Execution dans le conteneur Node 26 (image nousresearch/hermes-agent:v1.0.6)..." -ForegroundColor Cyan
    $lockJson = Get-Content (Join-Path $RepoRoot "pm\lock.json") -Raw | ConvertFrom-Json
    $pnpmVer = [string]$lockJson.packages.pnpm.version
    if (-not $pnpmVer) { $pnpmVer = "12.0.0" }
    $bootstrap = "export CI=true PNPM_HOME=/pnpm-store/cli-${pnpmVer}/node_modules/.bin PATH=/pnpm-store/cli-${pnpmVer}/node_modules/.bin:`$PATH; if ! command -v pnpm >/dev/null 2>&1; then npm install --prefix /pnpm-store/cli-${pnpmVer} pnpm@${pnpmVer} >/dev/null; fi"
    docker run --rm `
        -v "${RepoRoot}:/work" `
        -v hermes_fork_pnpm_store:/pnpm-store `
        -e "PNPM_STORE_DIR=/pnpm-store/store" `
        -w /work `
        --entrypoint bash `
        nousresearch/hermes-agent:v1.0.6 `
        -c "$bootstrap && $ShellCommand"
    if ($LASTEXITCODE -ne 0) {
        throw "Execution Node 26 Docker echouee ($LASTEXITCODE)"
    }
}

if ($Target -eq "tests") {
    Invoke-InNode26 "pnpm --filter hermes exec vitest run src/themes/presets.test.ts src/themes/portal.test.ts src/themes/marouanedev/liquid-glass.test.ts"
} elseif ($Target -eq "webapp") {
    Invoke-InNode26 "pnpm --filter hermes run build:webapp"
} elseif ($Target -eq "desktop") {
    Invoke-InNode26 "node scripts/build/electron-runtime.mjs --source . ; if (`$LASTEXITCODE -eq 0) { pnpm --filter hermes run pack }"
} elseif ($Target -eq "all") {
    Invoke-InNode26 "pnpm --filter hermes exec vitest run src/themes/presets.test.ts src/themes/portal.test.ts src/themes/marouanedev/liquid-glass.test.ts ; if (`$LASTEXITCODE -eq 0) { pnpm --filter hermes run build:webapp } ; if (`$LASTEXITCODE -eq 0) { node scripts/build/electron-runtime.mjs --source . } ; if (`$LASTEXITCODE -eq 0) { pnpm --filter hermes run pack }"
}

if ($DeployDesktop) {
    $src = Join-Path $RepoRoot "apps\desktop\release\win-unpacked"
    $dst = Join-Path $env:LOCALAPPDATA "Programs\Hermes-MarouaneDev"
    if (-not (Test-Path (Join-Path $src "Hermes.exe"))) {
        throw "Build win-unpacked introuvable dans $src"
    }
    Write-Host "Deploiement de Hermes Desktop MarouaneDev dans $dst..." -ForegroundColor Cyan
    Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -like "*Hermes-MarouaneDev*" -or $_.Name -eq "Hermes Agent.exe" } | ForEach-Object {
        Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    New-Item -ItemType Directory -Force -Path $dst | Out-Null
    robocopy $src $dst /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -gt 7) { throw "Robocopy echoue ($LASTEXITCODE)" }
    Start-Process -FilePath (Join-Path $dst "Hermes.exe") -WorkingDirectory $dst
    Write-Host "Hermes Desktop MarouaneDev relance." -ForegroundColor Green
}
