# Đặc tả chức năng và Tiêu chí nghiệm thu — GreenTrace AI

Tài liệu này là **bảng đối chiếu chính thức** dùng để kiểm soát phạm vi phát triển và nghiệm thu hệ thống sau khi hoàn thiện. Mọi chức năng ngoài danh sách dưới đây **không được tự ý bổ sung**.

---

## 1. Ma trận phân quyền theo 4 nhóm tác nhân

| Chức năng | `CoopOrg` (Hợp tác xã) | `SupplyOrg` (Sơ chế – Đóng gói – Bán lẻ) | `RegulatorOrg` (Cơ quan kiểm định) | Người tiêu dùng (Công khai) |
| :--- | :---: | :---: | :---: | :---: |
| Đăng nhập / Đăng xuất tài khoản tổ chức | Có | Có | Có | Không cần |
| Tạo lô rau mới & tải ảnh vườn | **Có** | Không | Không | Không |
| Ghi nhận thu hoạch & chỉ định đơn vị bàn giao | **Có** | Không | Không | Không |
| Xác nhận bàn giao hai bên (nhận hàng) | Không | **Chỉ đúng đơn vị được chỉ định** | Không | Không |
| Tải ảnh mẫu để AI phân loại chất lượng & chốt hạng | Không | **Có** | Không | Không |
| Đóng gói, cập nhật vận chuyển – bày bán & in mã QR | Không | **Có** *(khi đạt chất lượng)* | Không | Không |
| Gắn chứng nhận an toàn (VietGAP / phiếu kiểm nghiệm) | Không | Không | **Có** | Không |
| Xem bảng giám sát toàn chuỗi & lọc cảnh báo | Chỉ lô của mình | Chỉ lô liên quan | **Toàn bộ lô** | Không |
| Kích hoạt thu hồi sự cố | Không | Không | **Có** *(mọi thời điểm)* | Không |
| Quét mã QR tra cứu hồ sơ & đối chiếu toàn vẹn | Có | Có | Có | **Có** |

---

## 2. Đặc tả chi tiết 11 chức năng cốt lõi (`UC-01` – `UC-11`)

### UC-01: Đăng nhập & Xác thực tổ chức
* **Tác nhân:** `CoopOrg`, `SupplyOrg`, `RegulatorOrg`.
* **Đầu vào:** Tên đăng nhập, mật khẩu.
* **Xử lý:** Xác thực tài khoản trong PostgreSQL, cấp JWT chứa thông tin tổ chức (`orgId`) và mã đơn vị cụ thể (`unitId`, ví dụ `COOP_01`, `SOCHE_A`, `SOCHE_B`, `REG_01`).
* **Đầu ra:** Chuyển hướng vào giao diện quản lý đúng theo quyền của tổ chức đó.

### UC-02: Tạo lô rau mới
* **Tác nhân:** `CoopOrg`.
* **Đầu vào:** Mã lô (hoặc hệ thống tự sinh theo quy tắc `RC-<MãHTX>-<YYYYMMDD>-<STT>`), loại rau củ, vùng trồng, ngày gieo trồng, nhật ký canh tác cơ bản (phân bón, thời gian cách ly), 1 ảnh chụp vườn trồng.
* **Xử lý:** Lưu ảnh vườn lên IPFS nhận mã `CID`; lưu chi tiết nhật ký vào PostgreSQL và tính mã băm `SHA-256`; gọi hợp đồng thông minh ghi bản ghi tạo lô lên Blockchain.
* **Đầu ra:** Lô mới xuất hiện ở trạng thái **`Đang canh tác` (`CULTIVATING`)** kèm mã giao dịch Blockchain.

### UC-03: Ghi nhận thu hoạch & Đề nghị bàn giao
* **Tác nhân:** `CoopOrg`.
* **Đầu vào:** Chọn lô đang ở trạng thái `CULTIVATING`, nhập khối lượng thu hoạch thực tế (kg), ngày thu hoạch và **chọn đích danh mã đơn vị sơ chế nhận hàng** (ví dụ `SOCHE_A`).
* **Quy tắc bắt buộc:** Khối lượng thu hoạch phải `> 0`; bắt buộc chọn đúng một đơn vị nhận thuộc `SupplyOrg`.
* **Đầu ra:** Lô chuyển sang trạng thái **`Chờ bàn giao` (`PENDING_HANDOVER`)**, lưu cố định mã đơn vị nhận trên Blockchain.

### UC-04: Xác nhận bàn giao hai bên
* **Tác nhân:** `SupplyOrg` (đúng đơn vị được chỉ định ở UC-03).
* **Đầu vào:** Chọn lô đang ở trạng thái `PENDING_HANDOVER`, kiểm tra khối lượng và bấm xác nhận nhận hàng (hoặc từ chối nhận kèm lý do).
* **Quy tắc bắt buộc:** Hợp đồng thông minh kiểm tra đồng thời 2 điều kiện: (1) tài khoản thuộc `SupplyOrg` và (2) **mã đơn vị người gọi trùng khớp tuyệt đối với mã đơn vị nhận đã khóa trên sổ cái**. Nếu tài khoản đơn vị khác (ví dụ `SOCHE_B`) bấm xác nhận lô giao cho `SOCHE_A`, hệ thống phải từ chối.
* **Đầu ra:** Đủ chữ ký xác nhận hai bên, quyền quản lý lô chuyển sang đơn vị nhận, trạng thái đổi thành **`Đã tiếp nhận` (`RECEIVED`)**.

### UC-05: Phân loại chất lượng ngoại quan bằng AI
* **Tác nhân:** `SupplyOrg` (đơn vị đang giữ lô ở trạng thái `RECEIVED`).
* **Đầu vào:** Tải lên ảnh mẫu lô rau củ (qua Dropzone) và chọn loại rau củ.
* **Xử lý:**
  1. Gửi ảnh tới dịch vụ AI kiểm tra tính hợp lệ (từ chối ảnh sai định dạng hoặc quá mờ).
  2. Dịch vụ AI chạy mô hình CNN thật, trả về: hạng AI đề xuất (`LOAI_1`, `LOAI_2`, `LOAI_BO`), điểm chất lượng (`0–100`), độ tin cậy (`0–1`), phiên bản mô hình và ảnh bản đồ nhiệt **Grad-CAM**.
  3. Hiển thị trực quan ảnh gốc, ảnh Grad-CAM và kết quả cho nhân viên:
     - Nếu đồng ý: bấm xác nhận chốt hạng.
     - Nếu độ tin cậy `< 0,80` hoặc nhân viên muốn đổi hạng: cho phép chọn lại hạng chốt cuối nhưng **bắt buộc nhập lý do ghi đè (`overrideReason`)**.
  4. Lưu ảnh gốc và ảnh Grad-CAM lên IPFS; lưu bản ghi chi tiết vào PostgreSQL (tính `SHA-256`) và ghi kết quả lên Blockchain.
* **Quy tắc bắt buộc trên Hợp đồng thông minh:**
  - Nếu hạng chốt cuối là **`LOAI_BO`**: tự động chuyển trạng thái lô sang **`Đã loại bỏ` (`REJECTED`)**, khóa không cho đóng gói hay bán.
  - Nếu nhân viên **sửa nâng hạng cao hơn mức AI đề xuất** (ví dụ `LOAI_BO` $\rightarrow$ `LOAI_2`/`LOAI_1`, hoặc `LOAI_2` $\rightarrow$ `LOAI_1`): tự động gắn cờ **`OVERRIDE_FLAGGED`** trên sổ cái.
* **Đầu ra:** Hồ sơ phân loại AI được khóa trên Blockchain; lô chuyển sang **`Đã phân loại đạt` (`GRADED`)** hoặc **`Đã loại bỏ` (`REJECTED`)**.

### UC-06: Đóng gói & Phát hành mã QR
* **Tác nhân:** `SupplyOrg` (đơn vị đang giữ lô).
* **Đầu vào:** Số lượng gói thành phẩm, khối lượng mỗi gói (tính ra tổng khối lượng đóng gói).
* **Quy tắc bắt buộc trên Hợp đồng thông minh:**
  - Chặn thao tác nếu lô chưa ở trạng thái `GRADED` (tức chưa phân loại AI hoặc đã bị khóa `REJECTED`).
  - Chặn thao tác nếu **tổng khối lượng đóng gói > khối lượng thu hoạch** đã ghi ở UC-03.
* **Đầu ra:** Lô chuyển sang **`Đã đóng gói` (`PACKED`)**; giao diện hiển thị **tem mã QR** chứa đường dẫn `http://localhost:3000/trace/{batchId}` có nút tải ảnh QR / in tem.

### UC-07: Cập nhật vận chuyển & Bày bán
* **Tác nhân:** `SupplyOrg`.
* **Đầu vào:** Thông tin vận chuyển (nhiệt độ bảo quản, thời gian vận chuyển, điểm bán lẻ tiếp nhận).
* **Xử lý:** Lưu chi tiết vào PostgreSQL (tính `SHA-256`) và ghi sự kiện lên Blockchain.
* **Đầu ra:** Lô chuyển sang **`Đang bày bán` (`ON_SALE`)**.

### UC-08: Gắn chứng nhận an toàn thực phẩm
* **Tác nhân:** `RegulatorOrg`.
* **Đầu vào:** Chọn lô bất kỳ (trừ lô đã `RECALLED`), loại chứng nhận (VietGAP / Phiếu kiểm nghiệm mẫu), số hiệu, ngày hết hạn, kết quả và tệp PDF/ảnh chứng nhận.
* **Quy tắc bắt buộc:** Chỉ `RegulatorOrg` có quyền gọi; cho phép gắn ở cả giai đoạn đang canh tác (`CULTIVATING`) lẫn các giai đoạn sau sơ chế.
* **Đầu ra:** Lưu tệp chứng nhận lên IPFS (`CID`) và gắn bất biến vào hồ sơ lô trên Blockchain.

### UC-09: Giám sát & Lọc cảnh báo toàn chuỗi
* **Tác nhân:** `RegulatorOrg` (xem toàn bộ), `CoopOrg` và `SupplyOrg` (xem các lô thuộc phạm vi mình).
* **Đầu vào:** Từ khóa mã lô, bộ lọc trạng thái (`CULTIVATING`, `PENDING_HANDOVER`, `RECEIVED`, `GRADED`, `PACKED`, `ON_SALE`, `REJECTED`, `RECALLED`), bộ lọc cờ cảnh báo (`OVERRIDE_FLAGGED`).
* **Đầu ra:** Bảng dữ liệu hiển thị danh sách lô, trạng thái, hạng AI, cờ cảnh báo và truy cập nhanh màn hình chi tiết.

### UC-10: Kích hoạt thu hồi sự cố
* **Tác nhân:** `RegulatorOrg`.
* **Đầu vào:** Chọn lô cần thu hồi, nhập lý do thu hồi và tải lên biên bản kiểm nghiệm (PDF/ảnh).
* **Quy tắc bắt buộc:** Chỉ `RegulatorOrg` có quyền gọi, thực hiện được ở **mọi giai đoạn** của lô; sau khi chuyển sang `RECALLED`, không tổ chức nào có thể xóa hay chuyển ngược lại trạng thái khác.
* **Đầu ra:** Biên bản lưu IPFS, trạng thái lô chuyển sang **`Đang thu hồi` (`RECALLED`)** đồng bộ ngay trên toàn hệ thống.

### UC-11: Tra cứu công khai & Kiểm chứng toàn vẹn qua mã QR
* **Tác nhân:** Người tiêu dùng (không cần đăng nhập).
* **Đầu vào:** Mở đường dẫn `/trace/{batchId}` từ mã QR hoặc nhập mã lô.
* **Xử lý:**
  1. Đọc toàn bộ lịch sử sự kiện, phân loại AI, chứng nhận và mã băm chuẩn trực tiếp từ Blockchain.
  2. Tải dữ liệu chi tiết từ PostgreSQL và tệp ảnh/PDF từ IPFS, **tự động tính lại mã băm `SHA-256` và đối chiếu `CID`** so với bản ghi trên Blockchain.
* **Đầu ra:** Hiển thị rõ 1 trong 3 băng thông báo trạng thái:
  1. **Xanh — Hợp lệ (Nguyên vẹn):** Dữ liệu khớp sổ cái 100% và lô không bị thu hồi.
  2. **Cam — Cảnh báo dữ liệu ngoài chuỗi bị chỉnh sửa:** Phát hiện ít nhất 1 bản ghi trong PostgreSQL không khớp mã băm trên Blockchain.
  3. **Đỏ — LÔ HÀNG ĐANG THU HỒI:** Hiển thị lý do thu hồi và biên bản từ cơ quan kiểm định.
  * Kèm theo dòng thời gian các chặng, phần **Phân loại ngoại quan bằng AI** (hạng, điểm, ảnh gốc, ảnh Grad-CAM, trạng thái ghi đè nếu có) tách bạch rõ với phần **Chứng nhận an toàn thực phẩm** của cơ quan kiểm định.

---

## 3. Bảng chuyển trạng thái vòng đời lô rau

| Trạng thái hiện tại | Được phép chuyển sang | Tổ chức thực hiện | Điều kiện bắt buộc |
| :--- | :--- | :--- | :--- |
| *(Mới)* | `CULTIVATING` | `CoopOrg` | Tạo lô mới kèm ảnh vườn |
| `CULTIVATING` | `PENDING_HANDOVER` | `CoopOrg` | Nhập khối lượng thu hoạch `> 0` và chọn đích danh đơn vị nhận |
| `PENDING_HANDOVER` | `RECEIVED` | `SupplyOrg` | Đúng đơn vị được chỉ định xác nhận nhận hàng |
| `RECEIVED` | `GRADED` hoặc `REJECTED` | `SupplyOrg` | Đã chạy AI phân loại; `LOAI_BO` $\rightarrow$ `REJECTED`, ngược lại $\rightarrow$ `GRADED` |
| `GRADED` | `PACKED` | `SupplyOrg` | Tổng khối lượng đóng gói `≤` khối lượng thu hoạch |
| `PACKED` | `ON_SALE` | `SupplyOrg` | Ghi nhận thông tin vận chuyển và điểm bán |
| Mọi trạng thái *(trừ `RECALLED`)* | `RECALLED` | `RegulatorOrg` | Gắn lý do và biên bản thu hồi |

---

## 4. Danh sách 5 màn hình cốt lõi

1. **Màn hình Đăng nhập (`/login`):** Dùng block đăng nhập dựng sẵn của `shadcn/ui`; có danh sách chọn nhanh tài khoản thử nghiệm cục bộ cho từng tổ chức (gồm `COOP_01`, `SOCHE_A`, `SOCHE_B`, `REG_01`) để tiện kiểm thử.
2. **Màn hình Quản lý lô rau (`/batches`):** Khung Dashboard Sidebar của `shadcn/ui` + **ReUI Data Grid & Filters** (lọc theo trạng thái, hạng AI, cờ `OVERRIDE_FLAGGED`, ô tìm mã lô, nút Tạo lô mới chỉ hiện với `CoopOrg`).
3. **Màn hình Chi tiết & Vận hành lô (`/batches/[batchId]`):** **ReUI Stepper / Timeline** hiển thị tiến trình hiện tại + các hành động theo đúng quyền và trạng thái (bàn giao, xác nhận nhận hàng, đóng gói & xem/tải **Kibo UI QR Code**, cập nhật vận chuyển, gắn chứng nhận VietGAP, kích hoạt thu hồi) sử dụng **coss ui Form**.
4. **Màn hình Phân loại chất lượng AI (`/batches/[batchId]/grade`):** **Kibo UI Dropzone** tải ảnh mẫu + chọn loại rau củ $\rightarrow$ hiển thị song song ảnh gốc & ảnh **Grad-CAM**, hạng AI, điểm số, độ tin cậy $\rightarrow$ khung xác nhận hoặc ghi đè kèm ô lý do bắt buộc (`coss ui Form`) trước khi ký ghi lên Blockchain.
5. **Màn hình Tra cứu công khai (`/trace/[batchId]`):** Không cần đăng nhập; băng trạng thái toàn vẹn (Xanh/Cam/Đỏ), **ReUI Timeline** hành trình lô, khối **Phân loại ngoại quan AI** (ảnh gốc + Grad-CAM) tách biệt với khối **Chứng nhận an toàn thực phẩm**, và thông tin xác thực Blockchain (Transaction ID, mã băm, nút xem tệp IPFS).

---

## 5. Checklist tiêu chí nghiệm thu (`TC-01` – `TC-12`)

Hermes chỉ được xem là hoàn tất khi toàn bộ 12 kịch bản dưới đây chạy đạt thực tế trên `localhost`:

- [x] **TC-01 (Phân quyền tổ chức):** Tài khoản `CoopOrg` không thể gọi đóng gói hay thu hồi; `SupplyOrg` không thể tạo lô hay gắn chứng nhận VietGAP; `RegulatorOrg` không thể xác nhận bàn giao.
- [x] **TC-02 (Luồng chuẩn đầy đủ):** Tạo lô (`CoopOrg`) $\rightarrow$ Thu hoạch & giao cho `SOCHE_A` $\rightarrow$ `SOCHE_A` xác nhận nhận $\rightarrow$ AI phân loại đạt `LOAI_1` kèm Grad-CAM $\rightarrow$ Đóng gói sinh QR $\rightarrow$ Cập nhật bày bán $\rightarrow$ `RegulatorOrg` gắn VietGAP $\rightarrow$ Quét QR báo **Hợp lệ (Xanh)**.
- [x] **TC-03 (Khóa đích danh đơn vị nhận):** `CoopOrg` giao lô cho `SOCHE_A`; đăng nhập tài khoản `SOCHE_B` cố xác nhận nhận lô đó $\rightarrow$ hệ thống và Chaincode **từ chối**.
- [x] **TC-04 (Chặn lô hỏng từ AI):** Tải ảnh rau củ hỏng thật $\rightarrow$ AI chấm `LOAI_BO` kèm vùng Grad-CAM đúng chỗ hỏng $\rightarrow$ xác nhận lưu $\rightarrow$ lô tự khóa `REJECTED` và nút đóng gói/sinh QR bị chặn ở cả giao diện lẫn Chaincode.
- [x] **TC-05 (Ghi đè nâng hạng & Gắn cờ hậu kiểm):** AI chấm `LOAI_2` hoặc `LOAI_BO`, nhân viên sửa nâng lên `LOAI_1` $\rightarrow$ bắt buộc phải nhập lý do ghi đè; sau khi lưu, cờ **`OVERRIDE_FLAGGED`** tự động xuất hiện và lọc được ngay trên bảng của `RegulatorOrg`.
- [x] **TC-06 (Chặn gian lận khối lượng):** Lô thu hoạch `200 kg`; `SupplyOrg` cố nhập đóng gói `450 gói × 0,5 kg = 225 kg` $\rightarrow$ Chaincode từ chối.
- [x] **TC-07 (Chặn ảnh không hợp lệ):** Tải tệp sai định dạng hoặc ảnh quá mờ vào dịch vụ AI $\rightarrow$ trả thông báo lỗi rõ ràng, không tạo bản ghi phân loại giả.
- [x] **TC-08 (Phát hiện sửa lén dữ liệu PostgreSQL):** Dùng SQL sửa trực tiếp nhật ký canh tác hoặc thông tin vận chuyển trong PostgreSQL $\rightarrow$ mở lại `/trace/{batchId}` lập tức chuyển sang **Cảnh báo Cam (Lệch mã băm SHA-256)**.
- [x] **TC-09 (Thu hồi sự cố):** `RegulatorOrg` kích hoạt thu hồi kèm tệp PDF biên bản $\rightarrow$ trang `/trace/{batchId}` lập tức chuyển sang **Cảnh báo Đỏ (`Đang thu hồi`)** và mọi thao tác cập nhật tiếp theo của `CoopOrg`/`SupplyOrg` đều bị chặn.
- [x] **TC-10 (Kiểm chứng Blockchain thật):** Chạy lệnh truy vấn trực tiếp trên container `peer0.cooporg`, `peer0.supplyorg` và `peer0.regulatororg` đều trả về đúng dữ liệu lô hàng đồng bộ trên kênh `greentrace`.
- [x] **TC-11 (Kiểm chứng IPFS thật):** Mở đường dẫn ảnh gốc, ảnh Grad-CAM và PDF VietGAP trực tiếp qua IPFS Gateway `http://localhost:8080/ipfs/{CID}` hiển thị đúng tệp đã tải lên.
- [x] **TC-12 (Xuất bằng chứng thực nghiệm):** Sinh đầy đủ `specs/artifacts/ai-metrics.json`, `specs/artifacts/confusion-matrix.png` và ảnh chụp màn hình 5 giao diện thật để cập nhật Chương 4 báo cáo.
