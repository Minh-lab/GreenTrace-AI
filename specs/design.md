# Thiết kế kỹ thuật tổng thể — GreenTrace AI

Tài liệu này là **nguồn đặc tả kỹ thuật duy nhất** để Hermes triển khai đầy đủ ứng dụng web **GreenTrace AI** trên `localhost` theo **Phương án A (Full TypeScript + Python AI)**.

---

## 1. Quy hoạch cổng và dịch vụ trên `localhost`

Toàn bộ hệ thống chạy cục bộ trên một máy (không cấu hình cloud, tên miền hay HTTPS công khai):

| Dịch vụ | Công nghệ | Cổng `localhost` | Ghi chú |
| :--- | :--- | :---: | :--- |
| **Frontend** | Next.js (App Router) + TypeScript + Tailwind CSS 4 | `3000` | Chỉ gọi API sang Backend (`4000`) |
| **Backend API** | NestJS + TypeScript + Prisma + Fabric Gateway | `4000` | REST API + JWT Auth + gRPC Fabric |
| **AI Service** | Python 3.12 + FastAPI + PyTorch (`MobileNetV3`) | `8000` | Chỉ Backend gọi nội bộ |
| **PostgreSQL** | PostgreSQL 16 (Docker) | `5432` | Dữ liệu tài khoản & nhật ký off-chain |
| **IPFS (Kubo)** | Kubo IPFS Node (Docker) | `5001` (API), `8080` (Gateway) | Lưu ảnh vườn, ảnh mẫu, Grad-CAM, PDF |
| **Orderer (Raft)** | Hyperledger Fabric `2.5 LTS` (Docker) | `7050`, `7053` (Admin) | Sắp xếp giao dịch & đóng khối |
| **CoopOrg Peer + DB** | `peer0.cooporg` + CouchDB | `7051`, `5984` | MSP: `CoopOrgMSP` |
| **SupplyOrg Peer + DB** | `peer0.supplyorg` + CouchDB | `9051`, `6984` | MSP: `SupplyOrgMSP` |
| **RegulatorOrg Peer + DB** | `peer0.regulatororg` + CouchDB | `11051`, `7984` | MSP: `RegulatorOrgMSP` |
| **Chaincode (CCAAS)** | TypeScript (`fabric-contract-api`) (Docker) | `9999` (nội bộ mạng Docker) | Chạy cơ chế Chaincode-as-a-Service |

---

## 2. Thiết kế mạng Hyperledger Fabric 2.5 LTS (`infra/`)

### 2.1. Cấu trúc mạng
* **Phiên bản:** Dòng **Hyperledger Fabric 2.5 LTS** chính thức (ví dụ image `hyperledger/fabric-peer:2.5`, `fabric-orderer:2.5`, `fabric-tools:2.5`, `fabric-ca:1.5`).
* **3 Tổ chức:**
  1. `CoopOrg` (`CoopOrgMSP`, domain `cooporg.greentrace.local`)
  2. `SupplyOrg` (`SupplyOrgMSP`, domain `supplyorg.greentrace.local`)
  3. `RegulatorOrg` (`RegulatorOrgMSP`, domain `regulatororg.greentrace.local`)
* **Kênh duy nhất:** `greentrace` — cả 3 Peer đều join kênh này và lưu bản sao sổ cái đồng bộ trên CouchDB riêng.
* **Cơ chế chạy Chaincode trên Docker Windows:** Bắt buộc dùng **Chaincode-as-a-Service (CCAAS)** theo tài liệu chính thức của Fabric 2.5 LTS (`connection.json` + `metadata.json` đóng gói `.tgz` $\rightarrow$ `install` $\rightarrow$ `approveformyorg` trên cả 3 org $\rightarrow$ `commit` trên kênh `greentrace`). Cách này tránh lỗi Docker-in-Docker trên Windows và chạy ổn định 100%.

### 2.2. Quản lý danh tính theo đơn vị (`unitId`) để khóa đích danh bên nhận
Để phân biệt nhiều cơ sở trong cùng `SupplyOrg` (ví dụ `SOCHE_A` và `SOCHE_B`) theo `UC-03` và `UC-04`:
* Sử dụng **Fabric CA** (hoặc chứng thư X.509 sinh sẵn kèm thuộc tính tùy chỉnh `hf.EnrollmentID` / X.509 attribute `unitId`) để cấp danh tính chứng thư riêng cho tối thiểu **4 đơn vị thử nghiệm**:
  * `COOP_01` (thuộc `CoopOrgMSP`)
  * `SOCHE_A` (thuộc `SupplyOrgMSP`)
  * `SOCHE_B` (thuộc `SupplyOrgMSP`)
  * `REG_01` (thuộc `RegulatorOrgMSP`)
* Khi người dùng đăng nhập Backend, Backend chọn đúng chứng thư X.509 tương ứng với `unitId` của người dùng để ký giao dịch qua `@hyperledger/fabric-gateway`. Chaincode đọc `ctx.clientIdentity.getMSPID()` và `unitId` từ chứng thư để xác thực trực tiếp trên sổ cái.

---

## 3. Thiết kế Hợp đồng thông minh TypeScript (`chaincode/`)

Sử dụng `fabric-contract-api` + `fabric-shim` (TypeScript biên dịch sang Node.js 20 LTS). Chỉ triển khai **1 contract `GreenTraceContract`** với đúng **8 hàm cốt lõi**:

### 3.1. Cấu trúc bản ghi `BatchAsset` lưu trên sổ cái (JSON)
```ts
export type BatchStatus =
  | 'CULTIVATING'
  | 'PENDING_HANDOVER'
  | 'RECEIVED'
  | 'GRADED'
  | 'PACKED'
  | 'ON_SALE'
  | 'REJECTED'
  | 'RECALLED';

export type QualityGrade = 'LOAI_1' | 'LOAI_2' | 'LOAI_BO';

export interface BatchAsset {
  batchId: string;
  vegetableType: string;
  originLocation: string;
  coopUnitId: string;
  currentOwnerOrg: string;       // CoopOrgMSP | SupplyOrgMSP
  currentOwnerUnitId: string;    // COOP_01 | SOCHE_A | SOCHE_B
  targetUnitId?: string;         // Khóa đích danh bên nhận khi bàn giao
  harvestWeightKg?: number;
  packedWeightKg?: number;
  packageCount?: number;
  status: BatchStatus;
  overrideFlagged: boolean;
  gardenImageCid: string;
  cultivationHash: string;       // SHA-256 JSON nhật ký canh tác trên PostgreSQL
  events: BatchEvent[];          // Danh sách sự kiện kèm chữ ký org, unitId, hash, timestamp
  qualityGrade?: QualityRecord;  // Kết quả AI + xác nhận/ghi đè
  certificates: CertificateRecord[];
  recall?: RecallRecord;
  createdAt: string;
  updatedAt: string;
}
```

### 3.2. Danh sách 8 hàm Chaincode & Ràng buộc bắt buộc

| Hàm | MSP được phép | Ràng buộc nghiệp vụ cứng trong Chaincode |
| :--- | :--- | :--- |
| `CreateBatch` | `CoopOrgMSP` | Kiểm tra `batchId` chưa tồn tại; khởi tạo trạng thái `CULTIVATING`; lưu `coopUnitId`, `gardenImageCid`, `cultivationHash`. |
| `RecordEvent` | `CoopOrgMSP` hoặc `SupplyOrgMSP` | • `HARVEST` (`CoopOrgMSP`, từ `CULTIVATING`): yêu cầu `harvestWeightKg > 0` và bắt buộc có `targetUnitId` $\rightarrow$ đổi sang `PENDING_HANDOVER`.<br>• `SHIP_RETAIL` (`SupplyOrgMSP`, từ `PACKED`, đúng `currentOwnerUnitId`): lưu `shippingHash` $\rightarrow$ đổi sang `ON_SALE`. |
| `ConfirmHandover` | `SupplyOrgMSP` | Lô phải đang ở `PENDING_HANDOVER`; kiểm tra bắt buộc `callerUnitId === batch.targetUnitId` (khác đơn vị lập tức throw Error). Chấp nhận $\rightarrow$ chuyển `currentOwnerUnitId = callerUnitId`, trạng thái `RECEIVED`. |
| `RecordQualityGrade` | `SupplyOrgMSP` | Lô phải ở `RECEIVED` và đúng `currentOwnerUnitId`. Lưu `aiGrade`, `finalGrade`, `qualityScore`, `confidence`, `modelVersion`, `imageCid`, `gradcamCid`, `detailHash`, `isOverridden`, `overrideReason`. Nếu `isOverridden === true` mà thiếu `overrideReason` $\rightarrow$ từ chối. Nếu `finalGrade === 'LOAI_BO'` $\rightarrow$ đổi trạng thái thành `REJECTED`. Nếu nâng hạng (`LOAI_BO` $\rightarrow$ `LOAI_2`/`LOAI_1` hoặc `LOAI_2` $\rightarrow$ `LOAI_1`) $\rightarrow$ gán `overrideFlagged = true`. |
| `PackBatch` | `SupplyOrgMSP` | Lô phải ở `GRADED` (chặn nếu `REJECTED` hoặc chưa phân loại) và đúng `currentOwnerUnitId`. Kiểm tra `packedWeightKg > 0 && packedWeightKg <= batch.harvestWeightKg`. Đạt $\rightarrow$ chuyển sang `PACKED`. |
| `AttachCertificate` | `RegulatorOrgMSP` | Lô tồn tại và chưa ở `RECALLED`. Thêm bản ghi chứng nhận (`certType`, `certNumber`, `validUntil`, `pdfCid`, `certHash`) vào mảng `certificates`. |
| `TriggerRecall` | `RegulatorOrgMSP` | Lô tồn tại và chưa ở `RECALLED`. Lưu `reason`, `reportCid`, `recallHash`, `timestamp` và khóa trạng thái thành `RECALLED` vĩnh viễn. |
| `QueryBatchHistory` | Mọi MSP *(Evaluate / Chỉ đọc)* | Trả về toàn bộ đối tượng `BatchAsset` kèm lịch sử giao dịch từ `ctx.stub.getHistoryForKey(batchId)` (chứa `txId`, `timestamp`). |

---

## 4. Lưu trữ ngoài chuỗi (`PostgreSQL` + `IPFS`) và Chuẩn tính mã băm `SHA-256`

### 4.1. Bảng PostgreSQL (Prisma Schema tại `backend/prisma/schema.prisma`)
Chỉ giữ đúng các bảng cốt lõi:
* `User`: `id`, `username`, `passwordHash`, `fullName`, `orgMsp`, `unitId`, `unitName`, `createdAt`.
* `BatchDetail`: `batchId` (PK), `vegetableType`, `originLocation`, `sowingDate`, `fertilizerLog`, `pesticideWaitDays`, `notes`, `gardenImageCid`, `cultivationHash`, `updatedAt`.
* `BatchEventDetail`: `id`, `batchId`, `eventType` (`HARVEST`, `SHIP_RETAIL`), `payloadJson` (nhiệt độ bảo quản, thời gian vận chuyển, điểm bán lẻ, ghi chú), `payloadHash`, `createdByUnitId`, `createdAt`.
* `QualityInspectionDetail`: `id`, `batchId` (unique), `aiGrade`, `finalGrade`, `qualityScore`, `confidence`, `probabilitiesJson`, `modelName`, `modelVersion`, `weightsSha256`, `imageCid`, `gradcamCid`, `isOverridden`, `overrideReason`, `detailHash`, `createdAt`.
* `CertificateDetail`: `id`, `batchId`, `certType`, `certNumber`, `validUntil`, `notes`, `pdfCid`, `certHash`, `createdAt`.

### 4.2. Nguyên tắc tính `SHA-256` nhất quán (Canonical JSON)
* Viết một hàm dùng chung `canonicalHash(obj)` trong Backend: sắp xếp key theo thứ tự chữ cái (deterministic JSON stringify), băm `SHA-256` ra chuỗi hex chữ thường.
* Khi `GET /api/public/trace/:batchId` được gọi:
  1. Lấy `BatchAsset` (chứa các mã băm chuẩn) từ Fabric bằng `QueryBatchHistory`.
  2. Lấy các bản ghi chi tiết tương ứng từ PostgreSQL, tính lại `canonicalHash(...)` cho từng mục (`cultivationHash`, từng `eventHash`, `detailHash` của kiểm định AI, `certHash`).
  3. Đối chiếu từng mã băm tính lại với mã băm trên Fabric $\rightarrow$ trả về `integrityStatus: 'VALID' | 'TAMPERED'` kèm danh sách trường bị lệch (`tamperedFields`) nếu phát hiện chỉnh sửa PostgreSQL.

### 4.3. Lưu trữ IPFS (Kubo)
* Backend tải trực tiếp tệp ảnh vườn, ảnh mẫu rau, ảnh Grad-CAM (từ base64 AI trả về), PDF VietGAP và biên bản thu hồi lên IPFS HTTP API (`http://localhost:5001/api/v0/add?pin=true`).
* Đường dẫn hiển thị tệp trên giao diện trỏ tới IPFS Gateway cục bộ `http://localhost:8080/ipfs/{CID}` (hoặc proxy qua Backend `/api/files/{CID}`).

---

## 5. Hợp đồng REST API (`backend/` — NestJS tại `http://localhost:4000`)

| Nhóm | Method & Endpoint | Quyền | Chức năng |
| :--- | :--- | :--- | :--- |
| Auth | `POST /api/auth/login` | Public | Đăng nhập, trả JWT + thông tin `orgMsp`, `unitId` |
| Auth | `GET /api/auth/units` | Authenticated | Danh sách đơn vị nhận (`SOCHE_A`, `SOCHE_B`) để `CoopOrg` chọn |
| Batches | `GET /api/batches` | Authenticated | Danh sách lô (hỗ trợ lọc `status`, `aiGrade`, `overrideFlagged`, `search`) |
| Batches | `GET /api/batches/:batchId` | Authenticated | Chi tiết lô (kết hợp dữ liệu Fabric + PostgreSQL + kiểm tra toàn vẹn) |
| CoopOrg | `POST /api/batches` | `CoopOrgMSP` | Tạo lô mới (multipart: form + ảnh vườn) |
| CoopOrg | `POST /api/batches/:batchId/harvest` | `CoopOrgMSP` | Ghi thu hoạch & chỉ định `targetUnitId` |
| SupplyOrg | `POST /api/batches/:batchId/handover/confirm` | `SupplyOrgMSP` | Xác nhận nhận hàng (kiểm tra khớp `unitId`) |
| SupplyOrg | `POST /api/batches/:batchId/ai-preview` | `SupplyOrgMSP` | Gửi ảnh mẫu sang `ai-service` lấy kết quả dự đoán + Grad-CAM trước khi chốt |
| SupplyOrg | `POST /api/batches/:batchId/grade` | `SupplyOrgMSP` | Chốt kết quả phân loại AI (kèm ghi đè nếu có), lưu IPFS + ghi Fabric |
| SupplyOrg | `POST /api/batches/:batchId/pack` | `SupplyOrgMSP` | Đóng gói & mở phát hành mã QR |
| SupplyOrg | `POST /api/batches/:batchId/ship-retail` | `SupplyOrgMSP` | Cập nhật vận chuyển & lên kệ bày bán |
| Regulator | `POST /api/batches/:batchId/certificates` | `RegulatorOrgMSP` | Tải PDF/ảnh chứng nhận VietGAP + gắn Fabric |
| Regulator | `POST /api/batches/:batchId/recall` | `RegulatorOrgMSP` | Kích hoạt thu hồi sự cố kèm biên bản PDF |
| Public | `GET /api/public/trace/:batchId` | **Public** | Tra cứu lịch sử từ Fabric + tự động đối chiếu `SHA-256` PostgreSQL & IPFS |

---

## 6. Quy chuẩn UI/UX (`frontend/` — Dùng nguyên bản block dựng sẵn từ tác giả)

### 6.1. Nguyên tắc bắt buộc (Registry-First, Chống AI Slop)
1. **Không tự thiết kế hay tự viết lại component giao diện:** Mọi thành phần giao diện phải được cài từ nguồn chính thức của 4 bộ thư viện miễn phí và giữ nguyên bố cục/khoảng cách chuẩn của tác giả:
   * **`shadcn/ui` + Tailwind CSS 4 + `Lucide`:** Cài làm nền (`npx shadcn@latest init`), dùng block dựng sẵn **`login-01` hoặc `login-03`** cho trang đăng nhập và block **`sidebar-07` hoặc `dashboard-01`** cho khung quản trị.
   * **`ReUI`:** Dùng trực tiếp block dựng sẵn cho **Data Grid + Filters** (màn hình `/batches`), **Stepper** (tiến trình vòng đời lô) và **Timeline** (lịch sử truy xuất trên `/trace/[batchId]`).
   * **`coss ui`:** Dùng trực tiếp mẫu **Form / Field** dựng sẵn cho tất cả biểu mẫu tạo lô, thu hoạch, ghi đè phân loại AI, đóng gói, gắn chứng nhận và thu hồi.
   * **`Kibo UI`:** Dùng trực tiếp component **Dropzone** (tải ảnh vườn, ảnh kiểm định AI, PDF chứng nhận) và **QR Code** (hiển thị & tải tem mã QR).
2. **Tránh xung đột thư viện:** Mỗi loại component chỉ lấy từ **1 nguồn duy nhất** theo phân công ở trên (không cài đè `Button`/`Dialog` từ nhiều registry khác nhau).
3. **Thẩm mỹ thực dụng:**
   * Nền sáng sạch sẽ theo theme mặc định của `shadcn/ui` (trung tính xám/trắng, 1 màu nhấn xanh lá nông nghiệp dịu nhẹ cho nút chính; trạng thái chỉ dùng 3 màu ngữ nghĩa chuẩn: xanh đạt/hợp lệ, cam cảnh báo ghi đè/lệch mã băm, đỏ loại bỏ/thu hồi).
   * **Cấm tuyệt đối:** gradient tím/xanh neon, nền kính mờ (glassmorphism) rườm rà, hiệu ứng chuyển động thừa thãi, banner marketing không liên quan nghiệp vụ.
   * Trên màn hình `/trace/[batchId]` bắt buộc hiển thị **tách biệt rõ 2 thẻ**: *(1) Kết quả phân loại ngoại quan bằng AI* (ghi chú rõ chỉ đánh giá ngoại quan) và *(2) Chứng nhận an toàn thực phẩm của Cơ quan kiểm định*.
