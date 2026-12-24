# GreenTrace Phase 4 • frontend contract

Base `http://127.0.0.1:4000/api` (`localhost:4000` via IPv4). CORS permits http://localhost:3000 and http://127.0.0.1:3000. GET 200 / POST 201. No response envelope. Send `Authorization: Bearer <accessToken>` except login/public. JSON unless **form**: use FormData, file key always `file` (10 MiB maximum), other fields strings; let browser set Content-Type. Dates `YYYY-MM-DD`; timestamps ISO UTC. Treat `{message:string|string[],code?:string}` as error: 400 validation/preview, 401 login again, 403 MSP or wrong unit, 404 unknown ID, 409 ledger constraint/duplicate, 422 invalid image, 503 dependency failure. Refresh the asset before retrying an uncertain write. Never persist a preview as a grade yourself.

## Auth and queries

- POST `/auth/login` `{username,password}` → `{accessToken,user:{id,username,fullName,orgMsp,unitId,unitName}}`. `coop_01` → COOP_01 / CoopOrgMSP; `soche_a`, `soche_b` → SOCHE_A, SOCHE_B / SupplyOrgMSP; `reg_01` → REG_01 / RegulatorOrgMSP. Password `Demo@123`. Token valid 8h, default key rotates on restart. Logout clears client state.
- GET `/auth/units` → `[{unitId,unitName}]` supply recipients.
- GET `/batches?search=RC-COOP01&status=GRADED&aiGrade=LOAI_BO&overrideFlagged=true` → Asset[] with `history`. All parameters optional, search is a batch ID substring. Omit empty filters. Regulator all; coop its own; supply target/current owner only. `E2E-` IDs are real retained integration runs. Use search `RC-` to show demo/business IDs.
- GET `/batches/:id` (scoped) and GET `/public/trace/:id` (no auth) → Trace. Disable frontend caching. Show **red if status===RECALLED**, else orange if integrityStatus===TAMPERED, else green. Recall and integrity are independent. Use ledger fields for decisions, never off-chain notes.

## Writes

All except preview return the new flat Asset plus `txId`, not Trace. Refresh list/detail. `:id` means batchId. JSON numbers must be numbers. `?` denotes optional. Vegetables: `tomato | potato | cucumber | capsicum`. Grades: `LOAI_1 | LOAI_2 | LOAI_BO`.

| POST | Actor / state | Payload |
|---|---|---|
| `/batches` | coop | **form** `batchId` (1–80 ASCII alnum, hyphen or underscore), `vegetableType,originLocation,sowingDate,fertilizerLog,pesticideWaitDays` (digits), `notes?,file` garden image |
| `/batches/:id/harvest` | coop CULTIVATING | `{harvestDate,harvestWeightKg:number>0,targetUnitId,notes?}` |
| `/batches/:id/handover/confirm` | supply PENDING_HANDOVER | `{accepted:true}` or `{accepted:false,reason}`. Allow entering a direct ID on the supply list to try this POST even if detail is forbidden. SOCHE_B must **not** see SOCHE_A’s batch in its list. Wrong recipient → 403. |
| `/batches/:id/ai-preview` | owner supply RECEIVED | **form** `vegetableType` matching batch, `file` JPEG/PNG/WebP. Returns `{previewToken,aiGrade,qualityScore,confidence,probabilities:{fresh,rotten},requiresManualReview,modelName,modelVersion,weightsSha256,inferenceTimeMs,gradcamPngBase64}`. Prefix CAM with `data:image/png;base64,`; display local original. Token bound to account, unit and batch, up to 10 minutes, latest 24 previews per process. |
| `/batches/:id/grade` | owner supply RECEIVED | `{previewToken,finalGrade,overrideReason?}`. Reason required if changed OR confidence < 0.8. No AI data from client. LOAI_BO → REJECTED, otherwise GRADED. Upgrade → overrideFlagged. |
| `/batches/:id/pack` | owner supply GRADED | `{packageCount:positive integer,weightPerPackageKg:positive number}`. Total ≤ harvest. QR for packed/on-sale batch: `http://localhost:3000/trace/{batchId}`. |
| `/batches/:id/ship-retail` | owner supply PACKED | `{temperatureC:number,durationHours:number>=0,retailLocation,notes?}` |
| `/batches/:id/certificates` | regulator except RECALLED | **form** `certType,certNumber,validUntil,notes?,file` PDF/image. Put test result in notes. |
| `/batches/:id/recall` | regulator except RECALLED | **form** `reason,file` PDF/image |

## Read models

`Asset`: `batchId,vegetableType,originLocation,coopUnitId,currentOwnerOrg,currentOwnerUnitId,gardenImageCid,cultivationHash,status,overrideFlagged:boolean,createdAt,updatedAt,events[],certificates[],targetUnitId?,harvestWeightKg?,packageCount?,weightPerPackageKg?,packedWeightKg?,shippingHash?,qualityGrade?,recall?`.

- `events[]`: `{eventType,orgMsp,unitId,txId,timestamp,eventHash?,harvestDate?,harvestWeightKg?,targetUnitId?,accepted?,reason?,finalGrade?,packageCount?,weightPerPackageKg?,certNumber?}` chronological. Types CREATE, HARVEST, HANDOVER, QUALITY_GRADE, PACK, SHIP_RETAIL, CERTIFICATE, RECALL.
- `qualityGrade`: `{aiGrade,finalGrade,confidence,qualityScore,isOverridden,overrideReason:string|null,modelVersion,imageCid,gradcamCid,detailHash}`. Confidence 0–1, score 0–100.
- `certificates[]`: `{certType,certNumber,validUntil,pdfCid,certHash}`; `recall`: `{reason,reportCid,recallHash,timestamp}`. Files: `http://localhost:8080/ipfs/{CID}` (Kubo can redirect to `*.ipfs.localhost`), IPv4 path `http://127.0.0.1:8080/ipfs/{CID}`.
- Trace extends Asset: `history:[{txId,timestamp}]`, `integrityStatus:VALID|TAMPERED`, `tamperedFields:string[]`, `detail` (create fields except file + gardenImageCid,cultivationHash,updatedAt; nullable), `eventDetails:[{id,batchId,eventType,payloadJson,payloadHash,createdByUnitId,createdAt}]` (payloadJson = harvest or ship body), `inspection` (qualityGrade + id,batchId,probabilitiesJson,modelName,weightsSha256,createdAt; nullable), `certificateDetails` (certificates + id,batchId,notes,createdAt). Missing/unverifiable evidence is not marked valid.

## Windows Git Bash from repository root

Requires running infra, deployed chaincode/identities and AI per earlier phases. Fresh setup (generate before starting server; Windows may lock Prisma DLL while running):

```bash
export PATH="/c/Users/minhl/AppData/Local/GreenTrace/tools/node_modules/node-win-x64/bin:/c/Users/minhl/AppData/Local/GreenTrace/tools/node_modules/.bin:$PATH"
test -e backend/.env || cp backend/.env.example backend/.env
pnpm.cmd --dir backend install --frozen-lockfile
pnpm.cmd --dir backend generate
pnpm.cmd --dir backend migrate
pnpm.cmd --dir backend build
pnpm.cmd --dir backend start
```

Second shell with same PATH:

```bash
pnpm.cmd --dir backend test:e2e
pnpm.cmd --dir backend seed:demo
pnpm.cmd --dir backend test:demo
pnpm.cmd --dir backend demo:tamper
pnpm.cmd --dir backend demo:restore
```

`test:e2e` runs an isolated Nest listener using **real shared** services and unique persistent E2E IDs. `test:demo` expects the initial five demo states before interactive use. `seed:demo` resumes partial states; it does not rewind the ledger or reset a consumed -02. Demo IDs `RC-COOP01-20261115-01` … `-05`: green tomato, pending cucumber (use `dua-tuoi.jpg`), rejected potato, flagged tomato, recalled cucumber. Demo SQL changes only -01 notes, verifying trace before and after. PostgreSQL writes are staged in a per-batch locked transaction until Fabric commit. Not a distributed atomic commit: reconcile with ledger history on process loss or uncertain commit; IPFS pins may persist independently.
