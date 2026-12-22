# Workflow mẫu hoàn chỉnh: Hệ thống truy xuất nguồn gốc rau củ (Web Responsive + AI + IPFS + Hyperledger Fabric)

Tài liệu này mô tả **1 luồng nghiệp vụ mẫu thành công từ đầu đến cuối** (kèm 2 kịch bản chốt hạ bảo mật & thu hồi khi thuyết trình) cho lô **rau cải ngọt VietGAP** mã `RC-HTX01-20261115-01` (200 kg → 400 gói 0,5 kg).

---

## 1. Tóm tắt Input – Xử lý – Output

- **Input (Đầu vào):**
  1. Dữ liệu lô rau nhập qua từng khâu: thông tin lô, nhật ký canh tác (form hoặc giọng nói), ảnh vườn/rau, giấy chứng nhận VietGAP, xác nhận bàn giao hai bên, log nhiệt độ xe lạnh (và lệnh thu hồi nếu có sự cố).
  2. Yêu cầu tra cứu: lượt quét mã QR và câu hỏi tiếng Việt cho AI từ người tiêu dùng hoặc cơ quan kiểm định.
- **Output (Đầu ra):**
  1. **Hồ sơ nguồn gốc đã niêm phong trên Blockchain + tem mã QR** gắn lên bao bì (gồm Block, Transaction ID, chữ ký số hai bên, dấu thời gian, mã `CID` IPFS và `SHA-256`).
  2. **Trang web tra cứu công khai (`/trace/:maLo`):** dòng thời gian 5 chặng, ảnh/VietGAP từ IPFS, kết quả đối chiếu mã băm (`Hợp lệ` / `Bị sửa đổi`), cảnh báo đỏ khi thu hồi và câu trả lời từ AI Trợ lý.
  3. **Cảnh báo quản lý:** cảnh báo bất thường do AI phát hiện (vi phạm ngày cách ly, nhiệt độ xe lạnh, lệch khối lượng) và danh sách điểm bán cần khoanh vùng thu hồi.

---

## 2. Sơ đồ tổng thể luồng thành công (6 chặng)

```mermaid
flowchart TD
    S1["CHẶNG 1: Gieo trồng & Tạo lô (HTX)\nNông dân nói giọng nói + chụp ảnh vườn\n-> AI điền form & chấm ảnh 94/100\n-> IPFS (CID) + Fabric: TaoLoRau()\nTrạng thái: DangCanhTac"] --> S2["CHẶNG 2: Gắn chứng nhận (Cơ quan kiểm định)\nUpload PDF VietGAP -> AI OCR trích mã & hạn dùng\n-> IPFS (CID) + Fabric: GanChungNhan()\nTrạng thái: DangCanhTac (Đã có VietGAP)"]
    S2 --> S3["CHẶNG 3: Thu hoạch & Bàn giao 2 bên (HTX -> Sơ chế)\nHTX gửi 200 kg -> AI kiểm tra đủ ngày cách ly (OK)\n-> CapNhatSuKien (ChoXacNhan)\n-> Sơ chế quét QR thùng ký XacNhanBanGiao()\nTrạng thái: DaThuHoach"]
    S3 --> S4["CHẶNG 4: Sơ chế, chia gói & In tem QR (Cơ sở sơ chế)\nRửa, đóng 400 gói x 0,5 kg = 200 kg (Chaincode duyệt khớp)\n-> Chụp ảnh đóng gói (IPFS) -> Sinh 400 tem QR\nTrạng thái: DaDongGoi"]
    S4 --> S5["CHẶNG 5: Vận chuyển lạnh & Nhập kệ (Vận chuyển -> Cửa hàng)\nXe lạnh 6°C trong 3h -> AI kiểm tra log nhiệt độ (OK)\n-> Băm SHA-256 log nhiệt độ + Kênh riêng lưu giá bán\n-> Cửa hàng ký XacNhanBanGiao()\nTrạng thái: DangBan"]
    S5 --> S6["CHẶNG 6: Quét QR & Hỏi AI (Người tiêu dùng)\nQuét QR mở thẳng /trace/RC-HTX01-20261115-01\n-> Tự tính lại SHA-256 & CID -> KHỚP 100%\n-> Hiện dấu XANH 'An toàn - Nguyên vẹn'\n-> Hỏi AI Trợ lý -> Trả lời từ dữ liệu đã xác thực"]
```

---

## 3. Diễn biến chi tiết từng chặng

### Chặng 1: Khởi tạo lô & Nhật ký canh tác (Ngày 01/11 – 14/11)
- **Tác nhân:** Cán bộ HTX Nông nghiệp (đăng nhập Web trên điện thoại, tài khoản `HTX_MSP`).
- **Input:**
  - Bấm micro nói: *"Tạo lô cải ngọt VietGAP vườn số 2, diện tích 500m², bón phân hữu cơ ngày 05/11, không phun thuốc hóa học sau ngày 07/11, dự kiến thu 200 kg"*.
  - Chụp 1 ảnh luống rau bằng camera trình duyệt.
- **Xử lý:**
  1. **AI Voice-to-Form** tự bóc tách giọng nói thành biểu mẫu có cấu trúc; cán bộ HTX bấm duyệt.
  2. **AI Vision** kiểm tra ảnh → xác nhận đúng ảnh rau cải tươi, không dập úa (`qualityScore: 94/100`).
  3. Ảnh lưu lên **IPFS** (`CID = Qm8x9a...3f1`); nhật ký lưu **SQLite** và chuẩn hóa JSON băm `SHA-256 = a3f9c2...81e4`.
  4. Backend dùng chứng thư `HTX_MSP` gọi Chaincode `TaoLoRau(...)` → Orderer Raft đóng **Block #101**.
- **Output:** Lô `RC-HTX01-20261115-01` được tạo bất biến trên sổ cái · Trạng thái: **`DangCanhTac`**.

### Chặng 2: Gắn chứng nhận VietGAP (Ngày 10/11)
- **Tác nhân:** Cán bộ Cơ quan kiểm định (đăng nhập Web trên máy tính, `KiemDinh_MSP`).
- **Input:** Tải lên bản scan `VietGAP-HTX01-2026.pdf`.
- **Xử lý:**
  1. **AI OCR** tự đọc mã chứng nhận, ngày cấp và hạn hiệu lực (`12/2027`) điền sẵn vào form.
  2. Lưu PDF lên **IPFS** (`CID = Qm4v2c...9d0`), gọi `GanChungNhan(...)` → đóng **Block #102**.
- **Output:** Hồ sơ lô rau được gắn huy hiệu **VietGAP đã xác thực** (chỉ `KiemDinh_MSP` có quyền gọi hàm này).

### Chặng 3: Thu hoạch & Bàn giao hai bên — Dual sign-off (Sáng 15/11, 05:30)
- **Tác nhân:** HTX (bên giao) và Cơ sở sơ chế Y (bên nhận, `SoChe_MSP`).
- **Input:** HTX nhập khối lượng thu hoạch thực tế `200 kg`, chụp ảnh lô rau vừa cắt, chọn bên nhận là `SoChe_MSP`.
- **Xử lý:**
  1. **AI Anomaly Detection** kiểm tra thời gian cách ly: lần chăm sóc cuối cách ngày thu hoạch **8 ngày ≥ chuẩn 7 ngày** → **Hợp lệ**.
  2. HTX gọi `CapNhatSuKien(ThuHoach)` → trạng thái chuyển sang **`ChoXacNhan`**.
  3. Khi rau tới xưởng sơ chế (06:15), nhân viên sơ chế cân kiểm tra đủ `200 kg`, quét QR thùng hàng trên điện thoại và bấm **"Xác nhận nhận hàng"** → gọi `XacNhanBanGiao(...)`.
  4. Chaincode xác nhận đủ **2 chữ ký số (`HTX_MSP` + `SoChe_MSP`)** → đóng **Block #103**.
- **Output:** Quyền quản lý lô chuyển sang Cơ sở sơ chế · Trạng thái: **`DaThuHoach`**.

### Chặng 4: Sơ chế, chia gói & Sinh tem mã QR (Sáng 15/11, 07:30)
- **Tác nhân:** Cơ sở sơ chế Y (`SoChe_MSP`).
- **Input:** Ghi nhận rửa sạch, đóng thành **400 gói** (`0,5 kg/gói`), chụp ảnh thành phẩm.
- **Xử lý:**
  1. Chaincode kiểm tra luật chống gian lận khối lượng: `400 × 0,5 kg = 200 kg ≤ 200 kg` thu hoạch → **Cho phép**.
  2. Lưu ảnh đóng gói lên IPFS, ghi sự kiện `DongGoi` vào **Block #104**.
  3. Sinh bộ **tem mã QR** chứa đường dẫn `https://domain/trace/RC-HTX01-20261115-01` để in dán lên 400 gói rau.
- **Output:** 400 gói rau đã dán tem QR liên kết thẳng tới lô gốc · Trạng thái: **`DaDongGoi`**.

### Chặng 5: Vận chuyển lạnh & Nhập kệ bán lẻ (Sáng 15/11, 08:00 – 11:00)
- **Tác nhân:** Đơn vị vận chuyển Z (`VanChuyen_MSP`) và Cửa hàng Thực phẩm sạch A (`CuaHang_MSP`).
- **Input:**
  - Xe lạnh ghi nhận lộ trình 3 giờ với log nhiệt độ dao động `5,5 °C – 6,5 °C`.
  - HTX và Cửa hàng A ghi giá bán buôn `28.000 đ/kg` trên kênh riêng **`kenh-thuong-mai`**.
  - Cửa hàng A kiểm hàng tại kho và bấm ký xác nhận nhận hàng.
- **Xử lý:**
  1. **AI Anomaly Detection** quét toàn bộ log nhiệt độ (luôn trong ngưỡng an toàn `4–8 °C`) → **Hợp lệ**.
  2. Gom log nhiệt độ thành JSON chuẩn → băm **1 mã `SHA-256`** duy nhất ghi vào **Block #105** cùng chữ ký 2 bên (`VanChuyen_MSP` + `CuaHang_MSP`).
  3. Giá bán buôn chỉ đồng bộ trên kênh riêng `kenh-thuong-mai` (tài xế và người mua không nhìn thấy).
- **Output:** Lô rau lên kệ bày bán hợp lệ · Trạng thái: **`DangBan`**.

### Chặng 6: Người tiêu dùng quét mã QR & Hỏi đáp với AI (Trưa 15/11, 12:10)
- **Tác nhân:** Khách hàng tại Cửa hàng A (dùng camera điện thoại/Zalo, **không cần cài app hay đăng nhập**).
- **Input:** Quét tem QR mở thẳng `/trace/RC-HTX01-20261115-01` và hỏi AI: *"Rau này thu hoạch khi nào, có phun thuốc gần đây không và nên bảo quản thế nào?"*
- **Xử lý:**
  1. Backend gọi hàm chỉ đọc `TruyXuatLichSu("RC-HTX01-20261115-01")` trên Hyperledger Fabric.
  2. Tải ảnh vườn, PDF VietGAP từ IPFS và nhật ký + log nhiệt độ từ SQLite → **tự tính lại mã `CID` và `SHA-256`**.
  3. So khớp với mã băm khóa trong các Block `#101`–`#105` → **Khớp 100%**.
  4. **AI Trợ lý** đọc chính xác hồ sơ đã xác thực để trả lời câu hỏi của khách hàng.
- **Output trên màn hình điện thoại:**
  - Huy hiệu **XANH:** *"AN TOÀN — Dữ liệu khớp sổ cái Blockchain 100%, chưa từng bị chỉnh sửa"* (`DangBan`).
  - Dòng thời gian 5 chặng + ảnh vườn rau (điểm AI `94/100`) + chứng nhận VietGAP + nhiệt độ xe lạnh `6 °C`.
  - Câu trả lời tiếng Việt ngắn gọn từ AI về ngày thu hoạch, thời gian cách ly và cách bảo quản.

---

## 4. Hai kịch bản kiểm chứng bảo mật & thu hồi bổ sung khi demo thuyết trình

1. **Giả lập sửa lén dữ liệu off-chain:** Admin chạy `UPDATE` sửa nhật ký cách ly trong SQLite → tải lại `/trace/RC-HTX01-20261115-01` → hệ thống lập tức báo **Cảnh báo Cam ("Lệch mã băm SHA-256 — Dữ liệu đã bị chỉnh sửa sau khi ghi")**.
2. **Kích hoạt thu hồi sự cố:** Cơ quan kiểm định (`KiemDinh_MSP`) gọi `KichHoatThuHoi("RC-HTX01-20261115-01", ...)` → trạng thái đổi sang `ThuHoi`, cửa hàng nhận thông báo khoanh vùng đúng 400 gói thuộc lô và màn hình khách hàng quét QR lập tức chuyển sang **Cảnh báo Đỏ (`LÔ HÀNG ĐANG THU HỒI`)**.
