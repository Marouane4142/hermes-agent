<#
.SYNOPSIS
Construit la Webapp et/ou le Desktop Electron du fork MarouaneDev (utilise Node 26 via Docker si Node local < 26).

.EXAMPLE
.\scripts\marouanedev\build-marouanedev.ps1 -Target webapp
.\scripts\marouanedev\build-marouanedev.ps1 -Target tests
.\scripts\marouanedev\build-marouanedev.ps1 -Target desktop
#>
[CmdletBinding()]
param(
    [ValidateSet("webapp", "desktop", "tests", "all")]
    [string]$Target = "webapp",
    [switch]$DeployToLocalHermes
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path

function Invoke-InNode26 {
    param([string]$ShellCommand)
    $localMajor = 0
    try {
        $ver = (node -v 2>$null).Trim().TrimStart('v')
        $localMajor = [int]($ver.Split('.')[0])
    } catch {}

    if ($localMajor -ge 26) {
        Write-Host "[Node local v$ver] Execution directe..." -ForegroundColor Cyan
        Push-Location $RepoRoot
        try {
            Invoke-Expression $ShellCommand
            if ($LASTEXITCODE -ne 0) { throw "Commande echouee ($LASTEXITCODE)" }
        } finally {
            Pop-Location
        }
        return
    }

    Write-Host "[Node local < 26] Execution dans le conteneur Node 26 (image nousresearch/hermes-agent:v1.0.2)..." -ForegroundColor Cyan
    $lockJson = Get-Content (Join-Path $RepoRoot "pm\lock.json") -Raw | ConvertFrom-Json
    $pnpmVer = [string]$lockJson.packages.pnpm.version
    if (-not $pnpmVer) { $pnpmVer = "12.0.0" }
    Write-Host "  Version pnpm epinglee (pm/lock.json) : $pnpmVer" -ForegroundColor Gray
    $bootstrap = "export CI=true PNPM_HOME=/pnpm-store/cli-${pnpmVer}/node_modules/.bin PATH=/pnpm-store/cli-${pnpmVer}/node_modules/.bin:`$PATH; if ! command -v pnpm >/dev/null 2>&1; then npm install --prefix /pnpm-store/cli-${pnpmVer} pnpm@${pnpmVer} >/dev/null; fi"
    docker run --rm `
        -v "${RepoRoot}:/work" `
        -v hermes_fork_pnpm_store:/pnpm-store `
        -e "PNPM_STORE_DIR=/pnpm-store/store" `
        -w /work `
        --entrypoint bash `
        nousresearch/hermes-agent:v1.0.2 `
        -c "$bootstrap && $ShellCommand"
    if ($LASTEXITCODE -ne 0) {
        throw "Execution Node 26 Docker echouee ($LASTEXITCODE)"
    }
}

$installStep = "pnpm install --frozen-lockfile --ignore-scripts"

if ($Target -eq "tests") {
    Invoke-InNode26 "$installStep && pnpm --filter hermes exec vitest run src/themes/presets.test.ts src/themes/portal.test.ts src/themes/shell-default-skin.test.tsx src/themes/marouanedev/liquid-glass.test.ts"
} elseif ($Target -eq "webapp") {
    Invoke-InNode26 "$installStep && pnpm --filter hermes run build:webapp"
} elseif ($Target -eq "desktop") {
    Invoke-InNode26 "$installStep && pnpm --filter hermes run build"
} elseif ($Target -eq "all") {
    Invoke-InNode26 "$installStep && pnpm --filter hermes exec vitest run src/themes/presets.test.ts src/themes/portal.test.ts src/themes/shell-default-skin.test.tsx src/themes/marouanedev/liquid-glass.test.ts && pnpm --filter hermes run build:webapp && pnpm --filter hermes run build"
}

if ($DeployToLocalHermes -and (Test-Path (Join-Path $RepoRoot "apps\desktop\dist-webapp\index.html"))) {
    Write-Host "Deploiement de dist-webapp dans marouanedev-stack-hermes-1..." -ForegroundColor Cyan
    docker cp (Join-Path $RepoRoot "apps\desktop\dist-webapp/.") marouanedev-stack-hermes-1:/opt/hermes/apps/desktop/dist-webapp/
    if ($LASTEXITCODE -ne 0) { throw "Echec docker cp dist-webapp" }
    Write-Host "Webapp Liquid Glass deployee sur http://127.0.0.1:9120 (fais Ctrl+Shift+R)." -ForegroundColor Green
}
