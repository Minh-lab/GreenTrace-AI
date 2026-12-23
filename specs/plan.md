# Kế hoạch triển khai chi tiết cho Hermes — GreenTrace AI

Thực hiện xuyên suốt từ **Pha 0 đến Pha 5**. Tự kiểm chứng đầy đủ cổng kiểm chứng (Verification Gate) của mỗi pha trước khi sang pha kế tiếp; **không dừng báo cáo giữa chừng**, chỉ lập **1 báo cáo tổng thể ngắn gọn** sau khi hoàn thiện toàn bộ hệ thống và kiểm thử đạt đủ 12 tiêu chí nghiệm thu (`TC-01`–`TC-12`).

---

## Pha 0 — Chuẩn bị môi trường `localhost`

### Công việc
1. Kiểm tra các công cụ đã có trên máy (`git`, `docker`, `python 3.12`) và trạng thái Docker Desktop đang chạy Linux containers.
2. Cài đặt công cụ còn thiếu: **Node.js 20/22 LTS** và **`pnpm`** (qua `winget` hoặc `corepack`).
3. Tải bộ binary CLI của **Hyperledger Fabric 2.5 LTS** (`peer`, `configtxgen`, `cryptogen`, `osnadmin`, `fabric-ca-client` — đặt trong `infra/bin/` hoặc chạy trực tiếp qua container `hyperledger/fabric-tools:2.5` để tương thích tuyệt đối với Windows).

### Cổng kiểm chứng Pha 0
- `node -v`, `pnpm -v`, `python --version`, `docker info` đều thành công không lỗi.

---

## Pha 1 — Hạ tầng Docker (`infra/`)

### Công việc
1. Tạo cấu hình mạng Hyperledger Fabric `2.5 LTS` trong `infra/`:
   - `configtx.yaml` định nghĩa 3 tổ chức (`CoopOrg`, `SupplyOrg`, `RegulatorOrg`) và 1 kênh `greentrace`.
   - Script sinh chứng thư X.509 cho các nút mạng và 4 danh tính đơn vị (`COOP_01`, `SOCHE_A`, `SOCHE_B`, `REG_01` có gắn thuộc tính `unitId`).
   - `docker-compose.yml` gồm: `orderer.greentrace.local`, `peer0.cooporg`, `peer0.supplyorg`, `peer0.regulatororg`, 3 `couchdb`, `ipfs` (Kubo), `postgres` (PostgreSQL 16).
2. Viết script khởi tạo `infra/scripts/up.ps1` (và `down.ps1`) cho Windows PowerShell:
   - Khởi chạy container $\rightarrow$ tạo khối genesis kênh `greentrace` $\rightarrow$ join Orderer (`osnadmin`) $\rightarrow$ join cả 3 Peer vào kênh `greentrace` $\rightarrow$ cập nhật Anchor Peer.

### Cổng kiểm chứng Pha 1
- `docker ps` hiển thị toàn bộ container ở trạng thái `Up` / `healthy`.
- Lệnh `peer channel list` trên cả 3 Peer đều trả về kênh `greentrace`.
- `http://localhost:5001/api/v0/version` (IPFS) và kết nối PostgreSQL cổng `5432` hoạt động.

---

## Pha 2 — Hợp đồng thông minh TypeScript (`chaincode/`)

### Công việc
1. Khởi tạo dự án TypeScript trong `chaincode/` (`fabric-contract-api`, `fabric-shim`, `Dockerfile` chạy máy chủ CCAAS cổng `9999`).
2. Viết `GreenTraceContract` đúng **8 hàm** và toàn bộ ràng buộc đã quy định trong `specs/design.md` (mục 3.2):
   - Kiểm tra quyền MSP từng hàm.
   - Kiểm tra `callerUnitId === batch.targetUnitId` tại `ConfirmHandover`.
   - Tự động khóa `REJECTED` khi `finalGrade === 'LOAI_BO'` và tự gắn `overrideFlagged = true` khi nâng hạng tại `RecordQualityGrade`.
   - Chặn đóng gói khi chưa `GRADED` hoặc `packedWeightKg > harvestWeightKg` tại `PackBatch`.
   - Khóa vĩnh viễn khi `RECALLED`.
3. Đóng gói CCAAS `.tgz`, thêm container `chaincode-greentrace` vào mạng Docker, thực hiện đủ vòng đời `install` $\rightarrow$ `approveformyorg` (cả 3 tổ chức) $\rightarrow$ `commit` lên kênh `greentrace`.
4. Viết script kiểm thử CLI `infra/scripts/test-chaincode.ps1` chạy kiểm chứng trực tiếp các hàm và trường hợp bị từ chối.

### Cổng kiểm chứng Pha 2
- `peer lifecycle chaincode querycommitted --channelID greentrace` hiển thị `greentrace` version `1.0` đã commit bởi cả 3 Org.
- Script `test-chaincode.ps1` vượt qua cả luồng hợp lệ lẫn các trường hợp bị chặn (sai đơn vị nhận, lô hỏng bị khóa, vượt khối lượng thu hoạch).

---

## Pha 3 — Dịch vụ AI phân loại chất lượng thật (`ai-service/`)

### Công việc
1. Thiết lập môi trường ảo Python (`ai-service/.venv`) cài `fastapi`, `uvicorn`, `torch`, `torchvision`, `opencv-python-headless`, `pillow`, `scikit-learn`, `matplotlib`, `python-multipart`.
2. Tải tập dữ liệu ảnh rau củ mở (4 loại rau củ phổ biến theo `specs/ai-spec.md`), chia chuẩn `70/15/15`, ghi lại nguồn và thống kê vào `ai-service/DATASET.md`.
3. Viết và chạy `ai-service/scripts/train.py` huấn luyện **MobileNetV3-Small** (Transfer Learning) lưu trọng số thật vào `ai-service/models/mobilenetv3_veg.pt`.
4. Viết và chạy `ai-service/scripts/evaluate.py` trên tập Test xuất ra:
   - `specs/artifacts/ai-metrics.json`
   - `specs/artifacts/confusion-matrix.png`
5. Viết máy chủ FastAPI (`ai-service/app/main.py`) cổng `8000` gồm:
   - `GET /health`
   - `POST /api/v1/classify`: kiểm tra độ mờ/định dạng ảnh $\rightarrow$ suy luận `MobileNetV3` $\rightarrow$ ánh xạ ngưỡng sang `LOAI_1` / `LOAI_2` / `LOAI_BO` $\rightarrow$ sinh ảnh **Grad-CAM** PNG base64.
6. Viết script kiểm thử `ai-service/tests/test_api.py` kiểm tra ảnh rau tươi, ảnh rau hỏng và ảnh mờ/sai định dạng.

### Cổng kiểm chứng Pha 3
- Tệp `ai-service/models/mobilenetv3_veg.pt`, `specs/artifacts/ai-metrics.json`, `specs/artifacts/confusion-matrix.png` tồn tại với chỉ số đánh giá thật trên tập Test.
- `pytest` (hoặc script test API) đạt 100%: ảnh tươi trả `LOAI_1`/`LOAI_2`, ảnh hỏng trả `LOAI_BO` kèm ảnh Grad-CAM mở xem được, ảnh mờ trả HTTP `422`.

---

## Pha 4 — Máy chủ Backend NestJS (`backend/`)

### Công việc
1. Khởi tạo NestJS + TypeScript + Prisma ORM (PostgreSQL) tại `backend/`.
2. Xây dựng mô-đun cốt lõi:
   - `AuthModule`: JWT + seed sẵn 4 tài khoản thật cho 4 đơn vị (`COOP_01`, `SOCHE_A`, `SOCHE_B`, `REG_01`).
   - `FabricModule`: quản lý kết nối `@hyperledger/fabric-gateway` dùng chứng thư X.509 tương ứng của từng đơn vị (`COOP_01`, `SOCHE_A`, `SOCHE_B`, `REG_01`) kết nối đúng Peer cổng `7051`/`9051`/`11051`.
   - `IpfsModule`: upload & pin tệp qua IPFS HTTP API (`5001`) và trả về `CID`.
   - `AiClientModule`: gọi `http://localhost:8000/api/v1/classify`.
   - `BatchesModule` & `PublicTraceModule`: triển khai đủ 14 endpoint trong `specs/design.md` (mục 5) cùng hàm `canonicalHash` kiểm chứng toàn vẹn `SHA-256`.
3. Viết bộ kiểm thử tích hợp tự động (`backend/test/e2e-flow.spec.ts`) kiểm tra toàn bộ `TC-01` đến `TC-09` (bao gồm bước dùng SQL sửa trực tiếp PostgreSQL rồi gọi `GET /api/public/trace/:batchId` xác nhận trả về `integrityStatus === 'TAMPERED'`).
4. Triển khai bộ script dữ liệu mẫu và demo theo `specs/demo-scenarios.md`: chuẩn bị tệp ảnh/PDF trong `specs/demo-images/`, viết script `seed:demo` (tạo đủ 5 lô mẫu đi qua luồng thật API $\rightarrow$ AI $\rightarrow$ IPFS $\rightarrow$ Fabric), cùng 2 lệnh `demo:tamper` và `demo:restore`.

### Cổng kiểm chứng Pha 4
- Bộ kiểm thử tích hợp API đạt 100% các kịch bản `TC-01` đến `TC-09`.
- Mở trực tiếp tệp ảnh và PDF qua `http://localhost:8080/ipfs/{CID}` hiển thị đúng nội dung (`TC-11`).

---

## Pha 5 — Giao diện Web Next.js (`frontend/`) & Kiểm thử toàn hệ thống

### Công việc
1. Khởi tạo Next.js (App Router) + TypeScript + Tailwind CSS 4 trong `frontend/`.
2. Cài đặt **đúng bộ component dựng sẵn của tác giả** (không tự thiết kế lại):
   - `shadcn/ui` + `Lucide` (khung `dashboard`/`sidebar` và `login` block).
   - `ReUI` (Data Grid, Filters, Stepper, Timeline).
   - `coss ui` (Form/Field).
   - `Kibo UI` (Dropzone, QR Code).
3. Triển khai đúng **5 màn hình cốt lõi** theo `specs/functional-spec.md` (mục 4):
   - `/login`
   - `/batches`
   - `/batches/[batchId]`
   - `/batches/[batchId]/grade`
   - `/trace/[batchId]`
4. Chạy kiểm thử toàn luồng trên trình duyệt thật với tất cả 12 tiêu chí `TC-01` đến `TC-12` trong `specs/functional-spec.md`.
5. Chụp ảnh màn hình rõ nét của 5 màn hình chính (và trạng thái Cảnh báo Cam lệch mã băm / Cảnh báo Đỏ thu hồi) lưu vào `specs/artifacts/screenshots/` để đưa vào Chương 4 báo cáo.
6. Chạy thử trọn vẹn 5 bước kịch bản thuyết trình trong `specs/demo-scenarios.md` trên trình duyệt thật (sau khi chạy `seed:demo`, kiểm chứng `demo:tamper` và `demo:restore`) bảo đảm demo trơn tru không lỗi.

### Cổng kiểm chứng Pha 5 (Hoàn tất dự án)
- Toàn bộ 12 checkbox `TC-01`–`TC-12` trong `specs/functional-spec.md` đều kiểm chứng đạt thực tế.
- `pnpm build` (Backend & Frontend) biên dịch không lỗi TypeScript.
- Thư mục `specs/artifacts/` có đủ `ai-metrics.json`, `confusion-matrix.png`, log đo thời gian phản hồi Fabric/AI và ảnh chụp màn hình ứng dụng thật.
