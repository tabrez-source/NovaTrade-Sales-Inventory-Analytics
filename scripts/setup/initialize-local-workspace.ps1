$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$workspaceRoot = Split-Path -Parent $repoRoot
$privateRoot = Join-Path $workspaceRoot 'NovaTrade-Private'

$privateFolders = @(
    'backups',
    'database-backups',
    'full-data',
    'powerbi-service-exports',
    'raw-validation-evidence',
    'release-archives',
    'secrets',
    'temporary-files'
)

New-Item -ItemType Directory -Path $privateRoot -Force | Out-Null

foreach ($folder in $privateFolders) {
    New-Item -ItemType Directory -Path (Join-Path $privateRoot $folder) -Force |
        Out-Null
}

Write-Output "NovaTrade private workspace is ready: $privateRoot"
Write-Output 'No existing files were deleted or overwritten.'
