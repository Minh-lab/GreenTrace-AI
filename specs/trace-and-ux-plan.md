# Kế hoạch nâng cấp màn hình Tra cứu (`/trace`), ưu tiên hiển thị Sản phẩm – Đánh giá và chuẩn hóa nhãn người dùng — GreenTrace AI

Tài liệu này là đặc tả triển khai độc lập để **Hermes** thực hiện đợt nâng cấp UX tiếp theo trong `frontend/` sau đợt `specs/ui-upgrade-plan.md`.

---

## 1. Mục tiêu và nguyên tắc bắt buộc

1. **Chỉ chỉnh sửa trong `frontend/`:** Không thay đổi Backend, Chaincode, AI Service hay các tệp báo cáo trong `src/`, `docs/`, `assets/`, `output/`.
2. **Ưu tiên trải nghiệm người mua hàng khi quét QR (`/trace/[batchId]`):** Đặt **Ảnh thực tế sản phẩm + Đánh giá độ tươi & An toàn thực phẩm** lên ngay đầu trang (nhìn thấy ngay không cần cuộn trên cả điện thoại lẫn máy tính), sau đó mới kéo xuống xem Hành trình và Nhật ký canh tác.
3. **Loại bỏ nhãn kỹ thuật khỏi giao diện mặc định:** Thay toàn bộ thuật ngữ chuyên ngành (`Grad-CAM`, `SHA-256`, `IPFS`, `Transaction ID`, `OVERRIDE_FLAGGED`, `REJECTED`, `RECALLED`, `Mô hình v1.0.0`, `Không ghi đè`, mã `COOP_01`/`SOCHE_A`/`REG_01`) bằng ngôn ngữ phổ thông dễ hiểu. Gom toàn bộ thông số đối chứng kỹ thuật vào **1 mục thu gọn ở cuối trang** để vẫn phục vụ kiểm định và bảo vệ đồ án.
4. **Màn hình Tra cứu độc lập (`/trace`):** Thay Popover nhỏ ở Sidebar bằng 1 trang công khai hoàn chỉnh hỗ trợ vừa nhập mã lô vừa **quét mã QR thật bằng `jsQR`** (tải ảnh tem QR hoặc quét qua camera trên `localhost`).
5. **Giữ 100% dữ liệu thật & tự kiểm chứng:** Cập nhật đồng bộ `frontend/tests/browser.mjs` theo bộ nhãn mới và chạy qua toàn bộ cổng kiểm chứng trước khi báo cáo.

---

## 2. Danh sách tệp cần thêm / chỉnh sửa

| Tệp | Thao tác | Nội dung chính |
| :--- | :---: | :--- |
| `frontend/package.json` | Sửa | Chuyển `jsqr` từ `devDependencies` sang `dependencies` để dùng trực tiếp trong trang `/trace` khi build production. |
| `frontend/app/trace/page.tsx` | Thêm mới | Màn hình Tra cứu công khai (`/trace`): nhập mã lô + gợi ý nhanh + tải ảnh QR (Kibo Dropzone) & camera quét QR thật bằng `jsQR`. |
| `frontend/components/dashboard.tsx` | Sửa | Đổi mục `Tra cứu công khai (QR)` ở Sidebar từ Popover sang `<Link href="/trace">`. |
| `frontend/app/login/login-form.tsx` | Sửa | Thêm liên kết công khai `Tra cứu nguồn gốc bằng mã QR` dẫn tới `/trace` ở chân thẻ đăng nhập. |
| `frontend/components/common.tsx` | Sửa | Chuẩn hóa từ điển nhãn tiếng Việt thân thiện cho hạng chất lượng, cảnh báo hậu kiểm và bảng ánh xạ tên đơn vị (`unitNames`). |
| `frontend/components/evidence.tsx` | Sửa | Đơn giản hóa ngôn ngữ thẻ đánh giá AI (`Ảnh sản phẩm`, `Vùng AI kiểm tra`, `Độ tươi tốt`, bỏ `Mô hình v1.0.0` và `SHA-256` khỏi thẻ chính). |
| `frontend/components/record.tsx` | Sửa | Thiết kế lại thứ tự hiển thị cho `publicView` (`/trace/[batchId]`): **Tầng 1 Ảnh sản phẩm + Đánh giá & Chứng nhận → Tầng 2 Hành trình & Nhật ký canh tác → Tầng 3 Thông tin xác thực kỹ thuật (thu gọn)**; ẩn chữ `IPFS`/`SHA-256`/`Transaction ID` khỏi lớp mặc định; dùng IP động theo `hostname`. |
| `frontend/lib/api.ts` | Sửa | Dùng `window.location.hostname` cho địa chỉ API Backend (`:4000`) khi truy cập từ thiết bị cùng mạng LAN (fallback `127.0.0.1`). |
| `frontend/app/batches/overview/page.tsx` | Sửa | Bỏ `(REJECTED)`, `(RECALLED)`, `OVERRIDE_FLAGGED`, `CoopOrg`/`SupplyOrg` bằng nhãn tiếng Việt dễ hiểu. |
| `frontend/app/batches/page.tsx` | Sửa | Hiển thị tên đơn vị tiếng Việt ở cột `Đơn vị nhận`, nhãn bộ lọc `Cần hậu kiểm (Đã nâng hạng)` thay cho `OVERRIDE_FLAGGED`. |
| `frontend/app/batches/[batchId]/grade/page.tsx` | Sửa | Cập nhật nhãn form phân loại khớp với bảng thuật ngữ thân thiện (`Tốt (Loại 1)` / `Trung bình (Loại 2)` / `Hỏng (Loại bỏ)`). |
| `frontend/components/actions.tsx` & `frontend/components/kibo/qr-code/index.tsx` | Sửa | Kiểm chứng/sửa SVG QR đảm bảo `jsQR` giải mã 100% mọi lô (kể cả `RC-COOP01-20261115-01`), thêm nút `Tải ảnh PNG` bên cạnh `Tải mã QR` (`.svg`). |
| `frontend/components/ui/native-select.tsx` (hoặc `select.tsx`) | Sửa / Thêm | Khắc phục dứt điểm lỗi hiển thị 2 mũi tên lồng nhau ở ô `Loại chứng nhận` trên trình duyệt Edge/Windows. |
| `frontend/tests/browser.mjs` | Sửa | Cập nhật chuỗi đối chiếu theo nhãn mới và bổ sung bước kiểm thử màn hình `/trace` (giải mã tệp QR thật bằng Dropzone + `jsQR`). |

---

## 3. Chi tiết triển khai

### Phần A — Sắp xếp lại trang khách hàng `/trace/[batchId]` (`record.tsx` & `evidence.tsx`)

Khi `publicView === true` (khách hàng mở `/trace/[batchId]`), bố cục hiển thị từ trên xuống dưới bắt buộc theo đúng **3 tầng ưu tiên** sau:

#### Tầng 1 — Thấy ngay đầu trang (Sản phẩm có tốt và an toàn không?)
1. **Băng trạng thái toàn vẹn (trên cùng):**
   - Hợp lệ (`VALID` & không thu hồi): **`Thông tin đã xác thực · Chưa bị chỉnh sửa`** — *Hồ sơ nguồn gốc và hình ảnh khớp với dữ liệu gốc đã lưu.*
   - Sai lệch mã băm (`TAMPERED`): **`Cảnh báo: Hồ sơ có dấu hiệu bị chỉnh sửa`** — *Mục không khớp: ...*
   - Thu hồi (`RECALLED`): **`CẢNH BÁO THU HỒI · Không sử dụng sản phẩm này`** — hiện rõ lý do thu hồi và nút **`Xem biên bản thu hồi`**.
2. **Tiêu đề lô hàng ngắn gọn:**
   - Tên rau củ · Mã lô (VD: `Cà chua · RC-COOP01-20261115-01`), huy hiệu trạng thái (`Đang bày bán`, `Đang thu hồi`...) và tên đầy đủ nơi sản xuất (`HTX Rau An Toàn Đông Anh · Đông Anh, Hà Nội`).
3. **Khối ưu tiên số 1 — Ảnh sản phẩm & Kết quả đánh giá (`grid gap-4 lg:grid-cols-12`, đặt ngay dưới tiêu đề):**
   - **Cột trái / Trên cùng trên điện thoại (`lg:col-span-5`) — Ảnh thực tế của sản phẩm:**
     - Hiển thị nổi bật, rõ nét (`aspect-[4/3] w-full rounded-xl object-cover bg-muted`) ảnh sản phẩm của lô (`qualityGrade.imageCid` nếu đã phân loại AI; fallback sang `gardenImageCid` nếu chưa phân loại).
     - Nếu lô đã qua phân loại AI, có 2 nút chuyển nhanh ngay dưới/trên ảnh: **`Ảnh sản phẩm`** | **`Vùng AI kiểm tra`** (chuyển sang ảnh bản đồ nhiệt), kèm chú thích 1 dòng dễ hiểu: *Vùng màu nổi bật cho biết nơi hệ thống phát hiện vết dập, úa nếu có.*
   - **Cột phải (`lg:col-span-7`) — Đánh giá chất lượng & An toàn thực phẩm:**
     - **Khối 1 — Đánh giá độ tươi bên ngoài (AI):**
       - Hiển thị nhãn to, màu sắc rõ ràng: **`Tốt`** (xanh lá) / **`Trung bình`** (vàng cam) / **`Hỏng — Không đạt`** (đỏ).
       - Hiển thị **Độ tươi tốt: `99/100`** (kèm thanh mức độ trực quan) và trạng thái xác nhận: *Giữ nguyên kết quả AI* hoặc *Đã được cơ sở điều chỉnh lại* (kèm lý do nếu có).
       - Lưu ý ngắn bằng chữ nhỏ: *Chỉ đánh giá hình thức bề ngoài, không thay thế kiểm nghiệm an toàn thực phẩm.*
     - **Khối 2 — Chứng nhận an toàn thực phẩm:**
       - Nếu đã có chứng nhận: hiển thị tên chứng nhận, số hiệu, hạn đến ngày, kết quả và nút **`Xem giấy chứng nhận`** (mở tệp PDF/ảnh).
       - Nếu chưa có: hiển thị rõ *"Chưa có chứng nhận kiểm định đính kèm."*

#### Tầng 2 — Kéo xuống để xem nguồn gốc chi tiết (`grid gap-4 lg:grid-cols-2`)
1. **Hành trình lô rau:** Dòng thời gian các chặng chính bằng ngôn ngữ tự nhiên (VD: `Khởi tạo lô · HTX Rau An Toàn Đông Anh`, `Thu hoạch · 200 kg → Cơ sở Sơ chế & Đóng gói A`, `Kiểm tra chất lượng · Cơ sở Sơ chế & Đóng gói A`...), **không hiển thị `Transaction ID` hay `SHA-256` ở từng bước**.
2. **Nhật ký canh tác:** Ngày gieo trồng, thời gian cách ly thuốc bảo vệ thực vật, phân bón, ghi chú và nút **`Xem ảnh vườn trồng`**.

#### Tầng 3 — Thông tin xác thực kỹ thuật (1 khối thu gọn ở cuối trang)
- Dùng `<details className="rounded-xl border bg-muted/30 p-4">` với tiêu đề **`Thông tin xác thực kỹ thuật (Blockchain & Lưu trữ phân tán)`** (mặc định đóng).
- Khi bấm mở, hiển thị đầy đủ:
  - Phiên bản mô hình AI & độ chắc chắn (`%`),
  - Mã kiểm chứng `SHA-256` của canh tác, phân loại chất lượng, chứng nhận và từng sự kiện,
  - Danh sách `Transaction ID` của từng giao dịch trên sổ cái Hyperledger Fabric,
  - Liên kết tệp gốc trên IPFS Gateway (`localhost:8080/ipfs/{CID}`).
- *Lưu ý:* Trên giao diện nội bộ (`publicView === false` tại `/batches/[batchId]`), giữ nguyên bố cục vận hành (`Steps` + `Actions` theo vai trò) ở trên, đồng thời áp dụng cùng bộ nhãn tiếng Việt thân thiện ở dưới.

---

### Phần B — Xây dựng màn hình Tra cứu công khai (`/trace`) & Kiểm chứng QR thật

1. **Tạo `frontend/app/trace/page.tsx` (không yêu cầu đăng nhập):**
   - Thanh đầu trang công khai giống `/trace/[batchId]` (`GreenTrace AI`, có liên kết nhỏ `Đăng nhập tổ chức` bên phải).
   - **Thẻ 1 — Tra cứu theo mã lô:**
     - Ô nhập mã lô (`pattern="[A-Za-z0-9_\-]{1,80}"`) + nút `Tra cứu` điều hướng tới `/trace/{batchId}`.
     - Hàng nút gợi ý nhanh các lô mẫu phổ biến để người dùng/giảng viên bấm thử ngay (ví dụ: `RC-COOP01-20261115-01` *(Đang bày bán · Đạt chuẩn)*, `RC-COOP01-20261115-04` *(Có ghi đè hậu kiểm)*, `RC-COOP01-20261115-05` *(Đang thu hồi)*).
   - **Thẻ 2 — Quét mã QR thật (`jsQR`):**
     - **Tab 1 — Tải ảnh tem QR (mặc định, dùng `Kibo UI Dropzone`):** Nhận `.png`, `.jpg`, `.webp`, `.svg`. Khi người dùng chọn/thả tệp tem QR (kể cả tệp tải từ nút `Tải mã QR` hoặc `Tải ảnh PNG` của hệ thống), trình duyệt vẽ ảnh lên `<canvas>` ẩn có nền trắng và chạy `jsQR` giải mã:
       - Nếu chuỗi đọc được chứa `/trace/{batchId}` hoặc là mã lô hợp lệ, chuyển hướng thẳng sang `/trace/{batchId}`.
       - Nếu không đọc được mã QR, hiển thị thông báo tiếng Việt rõ ràng (*"Không nhận diện được mã QR trong ảnh. Vui lòng chọn ảnh rõ nét hơn."*).
     - **Tab 2 — Quét bằng camera:** Nút `Bật camera quét mã` dùng `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })` vẽ khung video lên `<canvas>` theo vòng lặp `requestAnimationFrame`, giải mã bằng `jsQR` và tự động dừng camera + chuyển trang ngay khi bắt được mã. Nếu máy không có camera hoặc bị chặn quyền (không phải `localhost`/`https`), hiển thị hướng dẫn dùng tab *Tải ảnh tem QR*.
2. **Sửa lỗi QR & Tải ảnh tem:**
   - Kiểm tra `frontend/components/kibo/qr-code/index.tsx`: bảo đảm `QR.toString` xuất SVG sạch với màu hex tương phản cao (`#18231d` trên `#ffffff`), không bị méo khi thu phóng và được `jsQR` giải mã thành công 100% cho mọi độ dài URL (bao gồm cả `http://localhost:3001/trace/RC-COOP01-20261115-01`).
   - Trong `frontend/components/actions.tsx` (`Packed`): giữ nút `Tải mã QR` xuất `.svg` (đảm bảo tiêu chí hiện có) và bổ sung nút `Tải ảnh PNG` (render canvas nền trắng có viền quiet-zone đầy đủ) để người dùng tải lên điện thoại hoặc thả ngay vào trang `/trace` khi demo.
3. **Cập nhật Sidebar & `/login`:**
   - Trong `frontend/components/dashboard.tsx`: thay Popover ở mục `Tra cứu công khai (QR)` bằng `<Link href="/trace">` chuyển thẳng sang màn hình `/trace`.
   - Trong `frontend/app/login/login-form.tsx`: thêm nút/liên kết nổi bật ở cuối thẻ đăng nhập dẫn tới `/trace` (*"Bạn là người tiêu dùng? Tra cứu nguồn gốc bằng mã QR"*).

---

### Phần C — Chuẩn hóa toàn bộ nhãn tiếng Việt & Sửa lỗi UI còn sót

1. **Từ điển nhãn dùng chung (`frontend/components/common.tsx`):**
   - `grades` (nội bộ): `{ LOAI_1: "Tốt (Loại 1)", LOAI_2: "Trung bình (Loại 2)", LOAI_BO: "Hỏng (Loại bỏ)" }`
   - `publicGrades` (khách hàng): `{ LOAI_1: "Tốt", LOAI_2: "Trung bình", LOAI_BO: "Hỏng (Không đạt)" }`
   - `unitNames`:
     - `COOP_01`: `"HTX Rau An Toàn Đông Anh"`
     - `SOCHE_A`: `"Cơ sở Sơ chế & Đóng gói A"`
     - `SOCHE_B`: `"Cơ sở Sơ chế & Đóng gói B"`
     - `REG_01`: `"Chi cục Kiểm định Chất lượng"`
   - `Flag`: đổi chữ hiển thị từ `OVERRIDE_FLAGGED` thành **`Cần hậu kiểm (Đã nâng hạng)`** (vẫn gắn `data-testid="override-flagged"` nếu cần).
2. **Làm sạch các nhãn kỹ thuật trên Dashboard & Danh sách lô:**
   - `frontend/app/batches/overview/page.tsx`:
     - Sơ đồ luồng: đổi các nhãn tác nhân `CoopOrg` / `Coop → Supply` / `SupplyOrg` / `Supply + AI` thành `Hợp tác xã` / `Bàn giao sơ chế` / `Cơ sở sơ chế` / `Kiểm tra chất lượng AI`; đổi `Đã loại bỏ bởi AI (REJECTED)` → `Đã loại bỏ (Không đạt)` và `Đang thu hồi sự cố (RECALLED)` → `Đang thu hồi sự cố`.
     - Chân biểu đồ Donut: đổi `OVERRIDE_FLAGGED: n lô` → `Cần hậu kiểm (nâng hạng): n lô`.
   - `frontend/app/batches/page.tsx`:
     - Cột `Đơn vị nhận`: hiển thị `unitNames[b.targetUnitId]` thay cho mã thô `SOCHE_A`.
     - Tùy chọn lọc cảnh báo: đổi nhãn hiển thị thành `"Cần hậu kiểm (Đã nâng hạng)"`.
3. **Sửa dứt điểm lỗi 2 mũi tên ở `<select>` (`native-select.tsx`):**
   - Chuyển sang dùng `Select` của `shadcn/ui` (dựa trên `@radix-ui` / `radix-ui` đã cài sẵn trong `frontend/package.json`) cho `Entry` khi có `options`, hoặc kiểm tra và loại bỏ hoàn toàn mũi tên gốc trên Edge/Chrome. Xác minh trực tiếp bằng ảnh chụp màn hình trên Edge tại `/batches/RC-COOP01-20261115-04` chỉ còn đúng 1 mũi tên.
4. **Tương thích truy cập mạng LAN (`frontend/lib/api.ts`, `frontend/components/record.tsx`):**
   - Tạo helper `serviceOrigin(port)`: phía trình duyệt trả về `` `${window.location.protocol}//${window.location.hostname}:${port}` `` (mặc định khi chạy `localhost` vẫn là `http://localhost:4000` và `http://localhost:8080`, khi mở từ thiết bị khác trong mạng LAN sẽ tự trỏ đúng IP máy chủ thay vì `127.0.0.1`).

---

## 4. Cổng kiểm chứng bắt buộc trước khi bàn giao

1. Cập nhật `frontend/tests/browser.mjs` khớp với bộ nhãn tiếng Việt mới (và cập nhật cách chọn option nếu dùng `shadcn/ui Select`), đồng thời thêm kiểm thử cho `/trace` (HTTP 200, nhập mã lô, và tải ảnh tem QR `.png`/`.svg` vào Dropzone để giải mã bằng `jsQR` dẫn tới `/trace/<batchId>`).
2. Chạy `pnpm --dir frontend build` biên dịch thành công, 0 lỗi TypeScript.
3. Khởi động lại container `frontend` (nếu đang chạy bằng Docker Compose tại cổng `3001`) để bản chạy thật đồng bộ với mã mới nhất.
4. Chạy toàn bộ `browser.mjs` đạt 100%, không có `pageerror`.
5. Kiểm tra trực quan ảnh chụp màn hình thực tế trên trình duyệt:
   - `/trace` (giao diện nhập mã + quét QR).
   - `/trace/RC-COOP01-20261115-01` và `/trace/RC-COOP01-20261115-05` trên cả màn hình máy tính và điện thoại (`390×844`): **Ảnh sản phẩm + Kết quả đánh giá + Chứng nhận an toàn** hiện ngay đầu trang, không còn chữ kỹ thuật ở lớp hiển thị chính.
   - `/batches/RC-COOP01-20261115-04`: ô `Loại chứng nhận` chỉ còn đúng 1 mũi tên.
