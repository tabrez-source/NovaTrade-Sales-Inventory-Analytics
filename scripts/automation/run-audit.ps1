# Windows PowerShell 5.1; run through run-audit.cmd. No external modules.
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$sql = Join-Path $root 'sql\audit\08_read_only_catalog.sql'
# Outside the checkout: repository QA intentionally inspects even untracked files.
$evidenceRoot = Join-Path (Split-Path $root -Parent) 'NovaTrade-Local-Evidence'
$runId = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ') + '-' + [Guid]::NewGuid().ToString('N')
$runDirectory = Join-Path $evidenceRoot $runId
$null = New-Item -ItemType Directory -Path $runDirectory
$output = Join-Path $runDirectory 'NovaTrade_Ref08_Evidence.txt'
$manifest = [ordered]@{
    run_id = $runId
    started_utc = [DateTime]::UtcNow.ToString('o')
    finished_utc = $null
    stage = 'read_only_v1_catalog'
    server = 'localhost'
    status = 'FAILED'
    git_commit = $null
    working_tree_dirty = $null
    source_sha256 = [ordered]@{}
    sqlcmd_exit_code = $null
    evidence_sha256 = $null
    recovery_readiness = 'NOT_ASSESSED'
    message = 'Audit did not complete.'
}
$code = 1
try {
    foreach ($tool in @('git', 'sqlcmd')) {
        if (-not (Get-Command $tool -CommandType Application -ErrorAction SilentlyContinue)) {
            throw "Required executable is missing from PATH: $tool"
        }
    }
    if (-not (Test-Path -LiteralPath $sql -PathType Leaf)) {
        throw "Audit script is missing: $sql"
    }
    $commit = & git -C $root rev-parse HEAD
    if ($LASTEXITCODE -ne 0) { throw 'Cannot record Git commit.' }
    $manifest.git_commit = [string]$commit
    $dirty = & git -C $root status --porcelain --untracked-files=normal
    if ($LASTEXITCODE -ne 0) { throw 'Cannot record Git working-tree state.' }
    $manifest.working_tree_dirty = [bool]$dirty
    foreach ($relative in @('sql/audit/08_read_only_catalog.sql', 'scripts/automation/run-audit.ps1', 'scripts/automation/run-audit.cmd')) {
        $manifest.source_sha256[$relative] = (Get-FileHash -LiteralPath (Join-Path $root $relative) -Algorithm SHA256).Hash
    }
    # Fixed local target, Windows authentication, no password or remote execution.
    # -C retains the existing local development certificate behavior.
    $sqlArgs = @('-S', 'localhost', '-E', '-C', '-b', '-X1', '-l', '15', '-t', '120', '-u', '-W', '-w', '65535', '-s', '|', '-i', $sql, '-o', $output)
    & sqlcmd @sqlArgs 1> (Join-Path $runDirectory 'sqlcmd.stdout.txt') 2> (Join-Path $runDirectory 'sqlcmd.stderr.txt')
    $manifest.sqlcmd_exit_code = $LASTEXITCODE
    if ($LASTEXITCODE -ne 0) { throw "SQLCMD failed with exit code $LASTEXITCODE. Inspect the evidence and stderr files." }
    if (-not (Test-Path -LiteralPath $output -PathType Leaf)) { throw 'SQLCMD did not create the evidence file.' }
    $content = Get-Content -LiteralPath $output -Raw
    foreach ($marker in @('######## NovaTrade_Staging ########', '######## NovaTrade_OLTP ########', '######## NovaTrade_DW ########', 'REFERENCE 08 COMPLETE')) {
        if ($content -notmatch ('(?m)^' + [regex]::Escape($marker) + '\r?$')) {
            throw "Missing required evidence marker: $marker"
        }
    }
    $manifest.status = 'COLLECTED'
    $manifest.message = 'Catalog collection completed. Business correctness and recovery readiness require separate review.'
    $code = 0
} catch {
    $manifest.message = $_.Exception.Message
} finally {
    if (Test-Path -LiteralPath $output -PathType Leaf) {
        $manifest.evidence_sha256 = (Get-FileHash -LiteralPath $output -Algorithm SHA256).Hash
    }
    $manifest.finished_utc = [DateTime]::UtcNow.ToString('o')
    $manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $runDirectory 'run.json') -Encoding UTF8
}
Write-Host "$($manifest.status): $($manifest.message)"
Write-Host "Evidence folder: $runDirectory"
exit $code
