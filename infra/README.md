# GreenTrace local network · Windows PowerShell

Docker Desktop (Linux), Python 3.12, Git for Windows/OpenSSL, Fabric 2.5 binaries in `infra/bin`. From `infra/`:

```powershell
. ./scripts/check-env.ps1
./scripts/up.ps1
python scripts/check-network.py
./scripts/deploy-chaincode.ps1
python scripts/check-commit.py
./scripts/test-chaincode.ps1
```

`./scripts/down.ps1` preserves volumes. Repeat up + deploy to resume. Never discard crypto, identities or runtime independently of volumes. Anchors are in the channel genesis block. This private demo uses local credentials and CCAAS on the internal Docker network only. The CLI tests write unique `CLI-` batches; these are ledger tests, not application seed data.

Postgres `postgresql://greentrace:greentrace@127.0.0.1:5432/greentrace`; offline Kubo RPC `http://127.0.0.1:5001/api/v0` (POST), gateway `http://127.0.0.1:8080/ipfs/`.

Fabric Gateway: `identities/<unitId>/{cert.pem,key.pem,tls.pem}` (client cert, signing key, peer TLS root). Connect to 127.0.0.1 at the port below with `grpc.ssl_target_name_override` set to `peer0.<org>.greentrace.local`.

| unitId | MSP | org | port |
|---|---|---|---|
| COOP_01 | CoopOrgMSP | cooporg | 7051 |
| SOCHE_A, SOCHE_B | SupplyOrgMSP | supplyorg | 9051 |
| REG_01 | RegulatorOrgMSP | regulatororg | 11051 |

Channel and chaincode both `greentrace`, default `GreenTraceContract`. Each write takes one JSON string with `batchId` plus the fields below. Returns JSON asset. Hashes are 64 hex digits. Unit derived from signed certificate, not payload.

- `CreateBatch`: vegetableType, originLocation, gardenImageCid, cultivationHash
- `RecordEvent`: eventType, eventHash; HARVEST adds harvestDate, harvestWeightKg, targetUnitId; SHIP_RETAIL also saves eventHash as shippingHash
- `ConfirmHandover`: accepted (boolean), reason required on refusal (returns to CULTIVATING; prior harvest remains in events)
- `RecordQualityGrade`: aiGrade, finalGrade, confidence, qualityScore, modelVersion, imageCid, gradcamCid, detailHash, isOverridden, overrideReason (required on changed grade, override or confidence below 0.8)
- `PackBatch`: packageCount, weightPerPackageKg
- `AttachCertificate`: certType, certNumber, validUntil, pdfCid, certHash
- `TriggerRecall`: reason, reportCid, recallHash

Evaluate `QueryBatchHistory` with the plain batchId. Flat asset with `history[{txId,timestamp}]` and chronological `events[{eventType,orgMsp,unitId,txId,timestamp,...}]`. Only HARVEST and SHIP_RETAIL carry eventHash. Dates from proposal timestamps are ISO UTC.
