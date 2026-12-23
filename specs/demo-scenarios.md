# Dữ liệu mẫu và Kịch bản Demo Thuyết trình — GreenTrace AI

Tài liệu này quy định **bộ dữ liệu mẫu (seed data)**, **bộ lệnh hỗ trợ demo** và **kịch bản trình bày trực tiếp** để người dùng có thể demo trơn tru toàn bộ tính năng cốt lõi trong 5–7 phút trước hội đồng.

---

## 1. Tài khoản mẫu bắt buộc (Seed mặc định)

Trên màn hình `/login`, bố trí 4 nút chọn nhanh tài khoản thử nghiệm cục bộ (mật khẩu chung dễ nhớ khi demo, ví dụ `Demo@123`):

| Tài khoản | Tổ chức (MSP) | Mã đơn vị (`unitId`) | Tên hiển thị | Vai trò khi demo |
| :--- | :--- | :--- | :--- | :--- |
| `coop_01` | `CoopOrgMSP` | `COOP_01` | HTX Rau An Toàn Đông Anh | Tạo lô, ghi thu hoạch và chỉ định đơn vị nhận |
| `soche_a` | `SupplyOrgMSP` | `SOCHE_A` | Cơ sở Sơ chế & Đóng gói A | Nhận đúng lô, chạy AI phân loại, đóng gói & sinh QR |
| `soche_b` | `SupplyOrgMSP` | `SOCHE_B` | Cơ sở Sơ chế & Đóng gói B | Dùng để chứng minh bị chặn khi nhận nhầm lô giao cho `SOCHE_A` |
| `reg_01` | `RegulatorOrgMSP` | `REG_01` | Chi cục Kiểm định Chất lượng | Gắn VietGAP, lọc cờ cảnh báo sửa hạng và kích hoạt thu hồi |

---

## 2. Bộ tệp mẫu sẵn dùng trong `specs/demo-images/`

Hermes chuẩn bị sẵn các tệp mẫu thực tế đặt tại `specs/demo-images/` (lấy ảnh thật từ tập Test của bộ dữ liệu AI, không dùng ảnh vẽ giả) để người thuyết trình tải lên trực tiếp:

* `vuon-rau-mau.jpg` — Ảnh vườn rau dùng khi demo tạo lô mới.
* `rau-tuoi-loai1.jpg` — Ảnh rau củ tươi thật (AI chấm `LOAI_1`).
* `rau-hong-loaibo.jpg` — Ảnh rau củ hư hỏng/úa thật (AI chấm `LOAI_BO`, Grad-CAM khoanh rõ vùng hỏng).
* `anh-mo-khong-dat.jpg` — Ảnh cố tình làm mờ để demo bộ lọc từ chối ảnh đầu vào (`HTTP 422`).
* `vietgap-mau.pdf` — Tệp PDF giấy chứng nhận VietGAP mẫu.
* `bien-ban-thu-hoi-mau.pdf` — Tệp PDF biên bản kiểm nghiệm không đạt mẫu.

---

## 3. Script tạo 5 lô rau mẫu thật (`seed-demo`)

Viết script `backend/scripts/seed-demo.ts` (chạy bằng lệnh `pnpm --dir backend seed:demo`).

**Nguyên tắc bắt buộc:** Script phải gọi tuần tự qua **Backend API $\rightarrow$ AI Service $\rightarrow$ IPFS $\rightarrow$ Hyperledger Fabric 2.5 thật** (tuyệt đối không chèn tắt trực tiếp vào PostgreSQL) để mọi lô mẫu đều có mã giao dịch Blockchain, mã `CID` IPFS và mã băm `SHA-256` khớp 100%.

| Mã lô mẫu | Loại rau | Trạng thái sau khi seed | Mục đích dùng khi demo |
| :--- | :--- | :--- | :--- |
| `RC-COOP01-20261115-01` | Cà chua | `ON_SALE` (`LOAI_1`, đã gắn VietGAP) | Mở trang `/trace/...` xem ngay trạng thái **Xanh — Hợp lệ**, dòng thời gian đầy đủ, ảnh gốc + Grad-CAM; đồng thời dùng làm lô mục tiêu cho kịch bản `tamper-demo`. |
| `RC-COOP01-20261115-02` | Dưa chuột | `PENDING_HANDOVER` (đích danh giao `SOCHE_A`, 200 kg) | Dùng để **thao tác trực tiếp trên sân khấu**: chứng minh `SOCHE_B` bị chặn, `SOCHE_A` nhận hàng, tải ảnh thật chạy AI trực tiếp và đóng gói sinh QR. |
| `RC-COOP01-20261115-03` | Khoai tây | `REJECTED` (AI chấm `LOAI_BO` từ `rau-hong-loaibo.jpg`) | Mở chi tiết lô cho giảng viên xem ảnh Grad-CAM vùng hỏng và chứng minh nút đóng gói/sinh QR đã bị khóa. |
| `RC-COOP01-20261115-04` | Cà chua | `GRADED` (`LOAI_1`, có cờ `OVERRIDE_FLAGGED`) | Đăng nhập `reg_01`, bật bộ lọc `OVERRIDE_FLAGGED` để thấy ngay lô bị nhân viên sửa nâng hạng cao hơn AI kèm lý do ghi đè. |
| `RC-COOP01-20261115-05` | Dưa chuột | `RECALLED` (đã gắn `bien-ban-thu-hoi-mau.pdf`) | Mở trang `/trace/...` cho giảng viên xem ngay **Cảnh báo Đỏ — Lô hàng đang thu hồi**. |

---

## 4. Script kiểm chứng sửa dữ liệu ngoài chuỗi (`tamper-demo` & `restore-demo`)

Không gắn nút "giả lập hack" trên giao diện web; thay vào đó cung cấp 2 lệnh dòng lệnh gọn tại `infra/scripts/` (hoặc npm script trong `backend/`):

* **`pnpm --dir backend demo:tamper`:** Chạy 1 câu lệnh SQL sửa trực tiếp trường ghi chú/nhật ký canh tác của lô `RC-COOP01-20261115-01` trong PostgreSQL (mô phỏng quản trị viên sửa lén cơ sở dữ liệu).
  * Kết quả mong đợi: Tải lại `http://localhost:3000/trace/RC-COOP01-20261115-01` $\rightarrow$ lập tức chuyển sang **Cảnh báo Cam (`Dữ liệu ngoài chuỗi bị chỉnh sửa — Lệch mã băm SHA-256`)** và chỉ rõ mục bị lệch.
* **`pnpm --dir backend demo:restore`:** Khôi phục lại đúng dữ liệu gốc của lô `RC-COOP01-20261115-01` trong PostgreSQL $\rightarrow$ tải lại trang tra cứu quay về **Xanh (`Hợp lệ`)**.

---

## 5. Kịch bản demo thuyết trình 5 phút (từng bước thao tác)

1. **Phút 1 — Xem tổng quan hồ sơ hoàn chỉnh (Người tiêu dùng):**
   * Mở sẵn `http://localhost:3000/trace/RC-COOP01-20261115-01` (không cần đăng nhập).
   * Chỉ nhanh: dấu **Xanh (Nguyên vẹn)**, dòng thời gian 3 tổ chức, thẻ **Phân loại ngoại quan AI** (ảnh gốc + Grad-CAM) tách bạch với thẻ **Chứng nhận an toàn VietGAP**.
2. **Phút 2 — Demo khóa đúng đơn vị nhận & AI phân loại trực tiếp (`SOCHE_B` $\rightarrow$ `SOCHE_A`):**
   * Đăng nhập `soche_b` $\rightarrow$ bấm xác nhận nhận lô `RC-COOP01-20261115-02` (giao cho `SOCHE_A`) $\rightarrow$ hệ thống **từ chối ngay**.
   * Chuyển sang `soche_a` $\rightarrow$ xác nhận nhận hàng thành công $\rightarrow$ vào màn hình Phân loại AI, tải ảnh `rau-tuoi-loai1.jpg` (hoặc `rau-hong-loaibo.jpg`) $\rightarrow$ AI trả hạng, điểm và bản đồ nhiệt Grad-CAM trực tiếp $\rightarrow$ chốt ghi lên Blockchain và sinh **mã QR**.
3. **Phút 3 — Demo khóa lô hỏng & hậu kiểm sửa hạng (`RegulatorOrg`):**
   * Đăng nhập `reg_01` $\rightarrow$ lọc danh sách thấy ngay lô `...03` bị khóa `REJECTED` và lô `...04` có cờ **`OVERRIDE_FLAGGED`** (nhân viên sửa nâng hạng AI).
4. **Phút 4 — Demo phát hiện sửa lén cơ sở dữ liệu (Tính toàn vẹn Blockchain):**
   * Mở terminal chạy `pnpm --dir backend demo:tamper` $\rightarrow$ tải lại trang `/trace/RC-COOP01-20261115-01` $\rightarrow$ hiện ngay **Cảnh báo Cam (Lệch mã băm SHA-256)**.
   * Chạy `pnpm --dir backend demo:restore` để khôi phục.
5. **Phút 5 — Demo thu hồi sự cố:**
   * Trên tài khoản `reg_01`, bấm kích hoạt thu hồi (hoặc mở sẵn lô `...05`) $\rightarrow$ màn hình tra cứu QR lập tức chuyển sang **Cảnh báo Đỏ (`Đang thu hồi`)** kèm tệp biên bản trên IPFS.
