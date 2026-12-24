$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot/.."
try {
    docker compose --profile ccaas down
    if ($LASTEXITCODE -ne 0) { throw "GreenTrace command exited $LASTEXITCODE" }
} finally { Pop-Location }
