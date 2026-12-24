$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot/.."
try {
    python scripts/network.py
    if ($LASTEXITCODE -ne 0) { throw "GreenTrace command exited $LASTEXITCODE" }
} finally { Pop-Location }
