# Dot-source to select the local toolchain for this PowerShell session.
$tools = Join-Path $env:LOCALAPPDATA 'GreenTrace\tools\node_modules'
$pythonDir = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312'
$bin = Join-Path $PSScriptRoot '..\bin'
$env:Path = "$tools\node-win-x64\bin;$tools\.bin;$pythonDir;$bin;$env:Path"
function Test-GreenTraceTool([string]$exe, [string]$arg, [string]$pattern) {
    $result = & $exe $arg
    if ($LASTEXITCODE -ne 0 -or ($result -join ' ') -notmatch $pattern) { throw "$exe $arg failed: $result" }
    $result
}
Test-GreenTraceTool git '--version' 'git version'
Test-GreenTraceTool node '-v' '^v(20|22)\.'
Test-GreenTraceTool pnpm.cmd '-v' '^\d+\.'
Test-GreenTraceTool python '--version' '^Python 3\.12\.'
Test-GreenTraceTool peer version 'Version: v?2\.5\.'
foreach ($tool in 'cryptogen','configtxgen','osnadmin','fabric-ca-client') { Get-Command "$tool.exe" -ErrorAction Stop | Select-Object -ExpandProperty Source }
$desktop = docker desktop status --format json
if ($LASTEXITCODE -eq 0 -and ($desktop | ConvertFrom-Json).Status -eq 'stopped') { throw 'Docker Desktop stopped. Check wsl --status and restart Windows if pending.' }
$engine = docker info --format '{{.OSType}} {{.ServerVersion}}'
if ($LASTEXITCODE -ne 0 -or $engine -notmatch '^linux ') { throw 'Docker Linux engine required' }
$engine
