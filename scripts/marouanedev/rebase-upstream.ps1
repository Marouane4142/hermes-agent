<#
.SYNOPSIS
Rebase propre de la branche marouanedev sur la derniere version upstream de NousResearch/hermes-agent.

.EXAMPLE
.\scripts\marouanedev\rebase-upstream.ps1
.\scripts\marouanedev\rebase-upstream.ps1 -TargetRef v1.0.4 -Push
#>
[CmdletBinding()]
param(
    [string]$TargetRef = "upstream/main",
    [switch]$Push,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
Push-Location $RepoRoot
try {
    $status = git status --porcelain
    if ($status) {
        throw "Working tree non propre. Commite ou stash tes changements avant de rebaser."
    }

    Write-Host "[1/4] Recuperation d'upstream (NousResearch/hermes-agent)..." -ForegroundColor Cyan
    git fetch upstream main --no-tags
    if ($TargetRef -match '^v\d') {
        git fetch upstream "refs/tags/${TargetRef}:refs/tags/${TargetRef}"
    }

    $currentBranch = (git rev-parse --abbrev-ref HEAD).Trim()
    $upstreamSha = (git rev-parse --short $TargetRef).Trim()
    $branchSha = (git rev-parse --short marouanedev).Trim()
    Write-Host "  Branche courante : $currentBranch | marouanedev=$branchSha | cible=$TargetRef ($upstreamSha)"

    $aheadBehind = (git rev-list --left-right --count "$TargetRef...marouanedev").Trim()
    Write-Host "  Ecart (upstream / marouanedev) : $aheadBehind"

    if ($DryRun) {
        Write-Host "[DryRun] Commits marouanedev qui seraient rejoues sur $TargetRef :" -ForegroundColor Yellow
        git log --oneline "$TargetRef..marouanedev"
        return
    }

    Write-Host "[2/4] Mise a jour de la branche locale main sur upstream/main..." -ForegroundColor Cyan
    git checkout main
    git merge --ff-only upstream/main

    Write-Host "[3/4] Rebase de marouanedev sur $TargetRef..." -ForegroundColor Cyan
    git checkout marouanedev
    git rebase $TargetRef
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Conflit detecte pendant le rebase. Resous les conflits puis lance : git rebase --continue"
        exit 1
    }

    $newSha = (git rev-parse --short HEAD).Trim()
    Write-Host "[4/4] Rebase reussi ! marouanedev pointe maintenant sur $newSha (base $TargetRef = $upstreamSha)." -ForegroundColor Green

    if ($Push) {
        Write-Host "Publication sur origin (main + marouanedev avec --force-with-lease)..." -ForegroundColor Cyan
        git push origin main
        git push --force-with-lease origin marouanedev
    } else {
        Write-Host "Pour publier sur ton fork GitHub : git push origin main; git push --force-with-lease origin marouanedev" -ForegroundColor Gray
    }
} finally {
    Pop-Location
}
