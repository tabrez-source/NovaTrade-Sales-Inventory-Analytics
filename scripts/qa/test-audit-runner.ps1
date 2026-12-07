# Tests use a fake sqlcmd in PATH. No SQL Server connection is made.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$source = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$temporary = Join-Path ([IO.Path]::GetTempPath()) ('NovaTrade audit tests ' + [Guid]::NewGuid().ToString('N'))
$repo = Join-Path $temporary 'checkout with spaces'
$bin = Join-Path $temporary 'fake tools'
$originalPath = $env:PATH
$originalMode = $env:NOVATRADE_TEST_MODE
function Assert-True($Condition, $Message) {
    if (-not $Condition) { throw $Message }
}
try {
    $null = New-Item -ItemType Directory -Path $repo, $bin, (Join-Path $repo 'scripts\automation'), (Join-Path $repo 'sql\audit') -Force
    Copy-Item (Join-Path $source 'scripts\automation\run-audit.*') (Join-Path $repo 'scripts\automation')
    Copy-Item (Join-Path $source 'sql\audit\08_read_only_catalog.sql') (Join-Path $repo 'sql\audit')
    & git -C $repo init --quiet
    if ($LASTEXITCODE -ne 0) { throw 'Test Git init failed.' }
    & git -C $repo -c user.name=Fixture -c user.email=fixture@novatrade.example commit --allow-empty --quiet -m fixture
    if ($LASTEXITCODE -ne 0) { throw 'Test Git commit failed.' }
    # Use an actual executable to preserve SQLCMD's native argument handling,
    # including the pipe delimiter; a batch-file fake would add CMD parsing.
    Add-Type -OutputAssembly (Join-Path $bin 'sqlcmd.exe') -OutputType ConsoleApplication -TypeDefinition @'
using System;
using System.IO;
using System.Text;
public class FakeSqlcmd {
    public static int Main(string[] args) {
        string output = null;
        for (int i = 0; i < args.Length - 1; i++) {
            if (args[i] == "-o") output = args[i + 1];
        }
        if (output == null) return 8;
        string mode = Environment.GetEnvironmentVariable("NOVATRADE_TEST_MODE");
        if (mode == "missing-output") return 0;
        string content = "######## NovaTrade_Staging ########\r\n" +
            "######## NovaTrade_OLTP ########\r\n######## NovaTrade_DW ########\r\n";
        if (mode != "missing-marker") content += "REFERENCE 08 COMPLETE\r\n";
        File.WriteAllText(output, content, Encoding.Unicode);
        return mode == "nonzero" ? 9 : 0;
    }
}
'@
    $env:PATH = $bin + ';' + $originalPath
    $evidence = Join-Path $temporary 'NovaTrade-Local-Evidence'
    $launcher = Join-Path $repo 'scripts\automation\run-audit.cmd'
    $expectedMessages = @{
        'success' = 'Catalog collection completed'
        'nonzero' = 'SQLCMD failed with exit code 9'
        'missing-marker' = 'Missing required evidence marker'
        'missing-output' = 'SQLCMD did not create the evidence file'
        'missing-script' = 'Audit script is missing'
    }
    $seen = @()
    foreach ($mode in @('success', 'nonzero', 'missing-marker', 'missing-output', 'missing-script')) {
        $env:NOVATRADE_TEST_MODE = $mode
        if ($mode -eq 'missing-script') { Remove-Item (Join-Path $repo 'sql\audit\08_read_only_catalog.sql') }
        & $launcher | Out-Host
        $exitCode = $LASTEXITCODE
        $new = @(Get-ChildItem -LiteralPath $evidence -Directory | Where-Object { $_.Name -notin $seen })
        Assert-True ($new.Count -eq 1) "Expected one new evidence directory for $mode"
        $seen += $new[0].Name
        $manifest = Get-Content -LiteralPath (Join-Path $new[0].FullName 'run.json') -Raw | ConvertFrom-Json
        Assert-True ($manifest.message.Contains($expectedMessages[$mode])) "Wrong result for $mode : $($manifest.message)"
        Assert-True ($manifest.recovery_readiness -eq 'NOT_ASSESSED') 'Collection must not claim recovery readiness.'
        if ($mode -eq 'success') {
            Assert-True ($exitCode -eq 0 -and $manifest.status -eq 'COLLECTED') 'Success was not recorded.'
            Assert-True ($manifest.git_commit -match '^[0-9a-f]{40}$') 'Missing Git revision.'
            Assert-True ($manifest.evidence_sha256 -match '^[0-9A-F]{64}$') 'Missing evidence fingerprint.'
        } else {
            Assert-True ($exitCode -ne 0 -and $manifest.status -eq 'FAILED') "Failure not propagated for $mode"
        }
        Write-Host "PASS: $mode"
    }
    Assert-True (@(Get-ChildItem -LiteralPath $evidence -Directory).Count -eq 5) 'Prior evidence was overwritten.'
    Write-Host 'PASS: five cases, paths with spaces, failure propagation, and evidence retention.'
} finally {
    $env:PATH = $originalPath
    $env:NOVATRADE_TEST_MODE = $originalMode
    if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary -Recurse -Force }
}

# Negative cases leave a nonzero native exit code for GitHub's PowerShell wrapper.
# Report suite success only after every assertion and cleanup has completed.
exit 0
