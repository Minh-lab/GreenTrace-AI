$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot/.."
try {
    python -u scripts/test-chaincode.py
    if ($LASTEXITCODE -ne 0) { throw "GreenTrace command exited $LASTEXITCODE" }
} finally { Pop-Location }
