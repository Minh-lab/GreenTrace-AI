# Kế hoạch nâng cấp giao diện trực quan & Sidebar phân vai — GreenTrace AI

Tài liệu này là đặc tả triển khai độc lập để **Hermes** nâng cấp giao diện quản trị (`frontend/`) bổ sung **Bảng điều khiển trực quan (`/batches/overview`)**, **Sidebar phân vai có số đếm thật**, **biểu đồ & sơ đồ luồng chuỗi cung ứng** và khắc phục các lỗi UI đã rà soát.

---

## 1. Phạm vi và nguyên tắc bắt buộc

1. **Chỉ chỉnh sửa trong `frontend/`:** Không sửa Backend, Chaincode, AI Service hay các tệp báo cáo trong `src/`, `docs/`, `assets/`, `output/`.
2. **100% dữ liệu thật (No Mock):** Toàn bộ thẻ KPI, số đếm badge trên Sidebar, sơ đồ luồng và biểu đồ đều tính trực tiếp từ API `GET /api/batches` hiện có. Không tạo dữ liệu mẫu giả trong frontend.
3. **Trang vào mặc định sau đăng nhập:** Sau khi đăng nhập thành công tại `/login`, điều hướng thẳng tới **`/batches/overview`** (Bảng điều khiển).
4. **Thư viện & thẩm mỹ nhất quán:**
   - Giữ nguyên nền sáng, font `Be Vietnam Pro`, màu nhấn xanh lá nông nghiệp (`--color-primary: #147648`) trong `frontend/app/globals.css`.
   - Sử dụng nguyên bản component **`shadcn/ui`** (`SidebarGroupLabel`, `SidebarMenuBadge`, `Tooltip`, `Card`, `Badge`, `Chart` dùng `recharts`) kết hợp `Lucide` icons.
   - Không dùng gradient neon, glassmorphism hay hiệu ứng thừa thãi.
5. **Tương thích Next.js 16:** Mọi trang Client Component dùng `useSearchParams()` phải bọc trong `<Suspense>` để `pnpm build` không lỗi.

---

## 2. Danh sách tệp cần thêm / chỉnh sửa

| Tệp | Thao tác | Vai trò |
| :--- | :---: | :--- |
| `frontend/package.json` | Sửa | Thêm gói `recharts` phục vụ `shadcn/ui Chart`. |
| `frontend/components/ui/chart.tsx` | Thêm mới | Cài nguyên bản component `chart` từ registry chính thức của `shadcn/ui`. |
| `frontend/app/globals.css` | Sửa | Khai báo thêm 5 biến màu `--chart-1` đến `--chart-5`. |
| `frontend/components/dashboard.tsx` | Sửa | Nâng cấp Sidebar 3 nhóm phân vai kèm `SidebarMenuBadge`, hộp tra cứu QR nhanh, Breadcrumb động, sửa lỗi chân Sidebar khi thu gọn. |
| `frontend/app/batches/overview/page.tsx` | Thêm mới | Trang **Bảng điều khiển** (4 thẻ KPI theo vai trò, Sơ đồ luồng tương tác, 2 biểu đồ `shadcn/ui Chart`, danh sách Việc cần xử lý ưu tiên). |
| `frontend/app/batches/page.tsx` | Sửa | Hỗ trợ tham số lọc qua URL (`?status=`, `?flag=1`, `?uncertified=1`, `?group=`, `?create=1`); xóa giá trị điền sẵn `"RC-"` ở ô tìm kiếm. |
| `frontend/app/login/login-form.tsx` | Sửa | Chuyển đích đăng nhập sang `/batches/overview`; bổ sung nhãn vai trò tiếng Việt cho 4 tài khoản thử nghiệm. |
| `frontend/components/ui/native-select.tsx` | Sửa | Khắc phục lỗi hiển thị hai mũi tên dropdown lồng nhau (`Chọn… ▼ ⌄`). |
| `frontend/tests/browser.mjs` | Sửa | Cập nhật `login()` chờ `**/batches/overview`, kiểm tra hiển thị Bảng điều khiển và giữ đạt toàn bộ `TC-01`–`TC-12`. |

---

## 3. Chi tiết triển khai theo từng pha

### Pha 1 — Cài đặt `shadcn/ui Chart` & Token màu biểu đồ
1. Trong `frontend/`, cài `recharts` (`pnpm add recharts`) và thêm `frontend/components/ui/chart.tsx` theo bản chuẩn của `shadcn/ui`.
2. Trong `frontend/app/globals.css` (bên trong `@theme inline`), bổ sung 5 biến màu ngữ nghĩa đồng bộ theme sẵn có:
   - `--color-chart-1: #147648;` (Đạt chuẩn / Loại 1 / Đang bày bán)
   - `--color-chart-2: #2b8a5b;` (Đang xử lý / Sơ chế – Đóng gói)
   - `--color-chart-3: #d97706;` (Cảnh báo / Loại 2 / Chờ bàn giao / `OVERRIDE_FLAGGED`)
   - `--color-chart-4: #bc2020;` (Loại bỏ / Đang thu hồi)
   - `--color-chart-5: #64748b;` (Đang canh tác / Chưa phân loại)

---

### Pha 2 — Nâng cấp Sidebar phân vai, Breadcrumb động & Điều hướng sau đăng nhập

#### 2.1. Điều hướng mặc định sau đăng nhập
- Trong `frontend/app/login/login-form.tsx`: đổi `location.assign("/batches")` thành `location.assign("/batches/overview")`.
- Trên 4 nút chọn nhanh tài khoản thử nghiệm (`COOP_01`, `REG_01`, `SOCHE_A`, `SOCHE_B`): hiển thị thêm chú thích vai trò tiếng Việt (`Hợp tác xã`, `Cơ quan kiểm định`, `Sơ chế & Đóng gói A`, `Sơ chế & Đóng gói B`). **Lưu ý:** Nếu đặt chú thích trong cùng button, cập nhật tương ứng `click(user)` trong `frontend/tests/browser.mjs` (hoặc đặt `aria-label={id}` / đặt chú thích ngoài nút để `getByRole("button", { name: id, exact: true })` vẫn khớp).

#### 2.2. Cấu trúc Sidebar 3 nhóm theo vai trò (`frontend/components/dashboard.tsx`)
- Tải danh sách lô thật qua `useRead<Batch[]>("/batches")` (chia sẻ qua context hoặc hook) để hiển thị số đếm chính xác trên `SidebarMenuBadge` (chỉ hiện badge khi số đếm `> 0`, riêng mục tổng luôn hiện số lô).
- Gắn thuộc tính `tooltip="..."` cho mọi `SidebarMenuButton` để khi thu gọn sang chế độ icon vẫn dễ nhận diện.
- Đánh dấu `isActive` chính xác dựa theo `usePathname()` + `useSearchParams()`.

**Nhóm 1 — Tổng quan (áp dụng cho cả 3 tổ chức):**
- `Bảng điều khiển` → `/batches/overview` (icon `LayoutDashboard`)
- `Quản lý lô rau` → `/batches` (icon `Boxes`, badge tổng số lô)

**Nhóm 2 — Hàng đợi công việc (tự động đổi theo `user.orgMsp`):**
- **Với `CoopOrgMSP` (Hợp tác xã):**
  - `Tạo lô rau mới` → `/batches?create=1` (icon `PlusCircle`)
  - `Đang canh tác` → `/batches?status=CULTIVATING` (icon `Sprout`, badge số lô `CULTIVATING`)
  - `Chờ đối tác nhận` → `/batches?status=PENDING_HANDOVER` (icon `Send`, badge số lô `PENDING_HANDOVER`)
  - `Loại bỏ / Thu hồi` → `/batches?group=issues` (icon `AlertTriangle`, badge số lô `REJECTED` + `RECALLED`)
- **Với `SupplyOrgMSP` (Sơ chế – Đóng gói – Bán lẻ):**
  - `Chờ xác nhận bàn giao` → `/batches?status=PENDING_HANDOVER` (icon `PackageCheck`, badge số lô `PENDING_HANDOVER` có `targetUnitId === user.unitId`)
  - `Chờ phân loại AI` → `/batches?status=RECEIVED` (icon `ScanSearch`, badge số lô `RECEIVED` thuộc `currentOwnerUnitId === user.unitId`)
  - `Chờ đóng gói & in QR` → `/batches?status=GRADED` (icon `QrCode`, badge số lô `GRADED` thuộc `currentOwnerUnitId === user.unitId`)
  - `Vận chuyển & bày bán` → `/batches?group=distribution` (icon `Truck`, badge số lô `PACKED` + `ON_SALE`)
  - `Loại bỏ / Thu hồi` → `/batches?group=issues` (icon `AlertTriangle`, badge số lô `REJECTED` + `RECALLED`)
- **Với `RegulatorOrgMSP` (Cơ quan kiểm định):**
  - `Cảnh báo nâng hạng AI` → `/batches?flag=1` (icon `ShieldAlert`, badge màu cam cho số lô `overrideFlagged === true`)
  - `Lô đang thu hồi` → `/batches?status=RECALLED` (icon `OctagonAlert`, badge màu đỏ cho số lô `RECALLED`)
  - `Lô bị loại bỏ (AI)` → `/batches?status=REJECTED` (icon `Ban`, badge số lô `REJECTED`)
  - `Chưa gắn chứng nhận` → `/batches?uncertified=1` (icon `FileWarning`, badge số lô có `certificates.length === 0 && status !== "RECALLED"`)

**Nhóm 3 — Tiện ích (chung cho 3 tổ chức):**
- `Tra cứu công khai (QR)` (icon `SearchCode`): mở popover/form nhỏ nhập mã lô và điều hướng tới `/trace/{batchId}` (hoặc mở tab mới).

#### 2.3. Sửa lỗi chân Sidebar & Breadcrumb động
- **Footer Sidebar:** Hiển thị 3 thông tin gọn gồm `user.unitId`, nhãn vai trò tiếng Việt (`Hợp tác xã` / `Sơ chế & Phân phối` / `Cơ quan kiểm định`) và `user.unitName` (cho phép xuống dòng mềm hoặc hiển thị đầy đủ qua `title={user.unitName}` không bị cắt xấu). **Bắt buộc** thêm `group-data-[collapsible=icon]:hidden` cho phần chữ bên cạnh icon `Building2` để khi thu gọn về thanh 48px không còn lòi ký tự `R` / `C`.
- **Header Breadcrumb động:**
  - `/batches/overview`: `Bảng điều khiển`
  - `/batches`: `Bảng điều khiển` > `Quản lý lô rau` (nếu đang lọc hàng đợi từ Sidebar, hiện tên hàng đợi tương ứng ở mục cuối)
  - `/batches/[batchId]`: `Quản lý lô rau` > `[batchId]`
  - `/batches/[batchId]/grade`: `Quản lý lô rau` > `[batchId]` > `Phân loại AI`

---

### Pha 3 — Xây dựng trang Bảng điều khiển trực quan (`frontend/app/batches/overview/page.tsx`)

Trang dùng 100% dữ liệu từ `useRead<Batch[]>("/batches")`, hiển thị trạng thái tải `Loading` khi đang đọc, bố cục 4 tầng rõ ràng:

#### Tầng 1 — Tiêu đề & 4 thẻ KPI theo vai trò (`grid gap-4 sm:grid-cols-2 xl:grid-cols-4`)
Mỗi thẻ là một `<Link>` bọc `Card` (hover nhẹ viền xanh), bấm vào lọc thẳng sang `/batches?...`:
- **`CoopOrgMSP`:**
  1. *Tổng lô đã tạo* (tổng số lô) → `/batches`
  2. *Tổng sản lượng thu hoạch* (`sum(harvestWeightKg)` kg) → `/batches`
  3. *Đang canh tác* (số lô `CULTIVATING`) → `/batches?status=CULTIVATING`
  4. *Đang bày bán* (số lô `ON_SALE`) → `/batches?status=ON_SALE`
- **`SupplyOrgMSP`:**
  1. *Chờ xác nhận bàn giao* (số lô `PENDING_HANDOVER` giao đúng `user.unitId`) → `/batches?status=PENDING_HANDOVER`
  2. *Chờ phân loại AI* (số lô `RECEIVED` thuộc `user.unitId`) → `/batches?status=RECEIVED`
  3. *Chờ đóng gói & in QR* (số lô `GRADED` thuộc `user.unitId`) → `/batches?status=GRADED`
  4. *Tỷ lệ đạt chuẩn AI* (`%` lô có `finalGrade !== 'LOAI_BO'` trên tổng số lô đã chấm AI, kèm `n/m lô`) → `/batches`
- **`RegulatorOrgMSP`:**
  1. *Tổng lô toàn chuỗi* → `/batches`
  2. *Đang lưu thông (Bày bán)* (`ON_SALE`) → `/batches?status=ON_SALE`
  3. *Cảnh báo nâng hạng AI* (`overrideFlagged === true`, nhấn màu cam nếu `> 0`) → `/batches?flag=1`
  4. *Thu hồi & Loại bỏ* (`RECALLED` + `REJECTED`, nhấn màu đỏ nếu `> 0`) → `/batches?group=issues`

#### Tầng 2 — Sơ đồ luồng chuỗi cung ứng tương tác (Interactive Pipeline Flow)
- Đặt trong 1 `Card` toàn chiều rộng (`Tiến độ dòng chảy lô rau trên chuỗi cung ứng`), vẽ bằng bố cục flex/grid sạch + mũi tên nối `ArrowRight` (cuộn ngang mượt trên màn hình nhỏ).
- Thể hiện **6 chặng chính nối tiếp nhau** gắn nhãn tổ chức phụ trách:
  1. `Đang canh tác` (`CoopOrg`)
  2. `Chờ bàn giao` (`Coop → Supply`)
  3. `Đã tiếp nhận` (`SupplyOrg`)
  4. `Phân loại đạt (AI)` (`Supply + AI`)
  5. `Đã đóng gói & QR` (`SupplyOrg`)
  6. `Đang bày bán` (`Bán lẻ / QR`)
- Bên dưới có dải **nhánh ngoại lệ** (2 thẻ nhỏ tách rõ): `Đã loại bỏ bởi AI (REJECTED)` và `Đang thu hồi sự cố (RECALLED)`.
- Mỗi nút chặng hiển thị **số lượng lô thật** hiện tại; bấm vào nút bất kỳ dẫn thẳng sang `/batches?status=<STATUS>`.

#### Tầng 3 — Hai biểu đồ dữ liệu thật (`grid gap-4 lg:grid-cols-2`, dùng `shadcn/ui Chart`)
1. **Biểu đồ 1 (Trái) — Biểu đồ cột ngang (`BarChart`, `layout="vertical"`):**
   - Tiêu đề: `Phân bố lô theo trạng thái vòng đời`.
   - Trục Y là tên trạng thái tiếng Việt (chỉ cần hiện đủ các trạng thái chính hoặc cả 8 trạng thái), trục X là số lượng lô (số nguyên), có `ChartTooltip` chuẩn `shadcn/ui`.
2. **Biểu đồ 2 (Phải) — Biểu đồ Donut (`PieChart` có `innerRadius`):**
   - Tiêu đề + 2 nút chuyển nhanh trên góc phải thẻ: **`Kết quả AI`** | **`Loại rau củ`**.
   - **Chế độ `Kết quả AI`:** 4 lát cắt (`Loại 1`, `Loại 2`, `Loại bỏ`, `Chưa phân loại`), hiển thị điểm chất lượng AI trung bình (ví dụ `Điểm TB: 78/100`) và chú thích số lô có ghi đè nâng hạng (`OVERRIDE_FLAGGED`).
   - **Chế độ `Loại rau củ`:** 4 lát cắt (`Cà chua`, `Dưa chuột`, `Khoai tây`, `Ớt chuông`) theo tên tiếng Việt từ `veg`.
   - Có phần chú giải (`Legend`) rõ ràng kèm số lượng từng nhóm.

#### Tầng 4 — Danh sách "Việc cần xử lý ưu tiên" (`Card`)
- Hiển thị tối đa **5 lô ưu tiên nhất** theo đúng vai trò:
  - `CoopOrg`: lô `CULTIVATING` (hành động: `Ghi thu hoạch`).
  - `SupplyOrg`: ưu tiên `PENDING_HANDOVER` (đúng `targetUnitId`, hành động `Xác nhận nhận`) → `RECEIVED` (hành động `Phân loại AI`, link thẳng `/batches/[id]/grade`) → `GRADED` (hành động `Đóng gói & QR`).
  - `RegulatorOrg`: ưu tiên lô `overrideFlagged === true` (hiện badge `OVERRIDE_FLAGGED`) → lô chưa có chứng nhận (`certificates.length === 0 && status !== "RECALLED"`, hành động `Gắn chứng nhận / Kiểm tra`).
- Nếu không có lô nào tồn đọng, hiển thị thông báo gọn `Không có lô tồn đọng cần xử lý ngay.`

---

### Pha 4 — Đồng bộ lọc URL trên `/batches` và sửa lỗi giao diện

1. **Hợp đồng tham số URL tại `frontend/app/batches/page.tsx`** (nhớ bọc component dùng `useSearchParams()` trong `<Suspense>`):
   - `?status=CULTIVATING|PENDING_HANDOVER|RECEIVED|GRADED|PACKED|ON_SALE|REJECTED|RECALLED`: lọc đúng trạng thái tương ứng.
   - `?flag=1`: lọc các lô có `overrideFlagged === true`.
   - `?uncertified=1`: lọc các lô có `certificates.length === 0 && status !== "RECALLED"`.
   - `?group=issues`: lọc các lô có `status` thuộc `["REJECTED", "RECALLED"]`.
   - `?group=distribution`: lọc các lô có `status` thuộc `["PACKED", "ON_SALE"]`.
   - `?create=1`: với `CoopOrgMSP`, tự động mở sẵn biểu mẫu `Create` (`creating = true`).
   - Khi có tham số lọc từ URL, hiển thị một dải chip/nút `Đang xem: <Tên hàng đợi>` kèm liên kết `Xem tất cả` về `/batches`.
   - Khi `SupplyOrgMSP` lọc `?status=PENDING_HANDOVER`, vẫn giữ khối `Direct` (`Xác nhận bàn giao theo mã lô`) ở đầu trang để `SOCHE_B` kiểm thử nhận theo mã như cũ.
2. **Sửa lỗi ô tìm kiếm:** Đổi `useState("RC-")` thành `useState("")` và đặt `placeholder="Tìm mã lô (VD: RC-...)"`.
3. **Sửa lỗi 2 mũi tên ở `frontend/components/ui/native-select.tsx`:** Kiểm tra và bảo đảm `<select>` ẩn hoàn toàn mũi tên mặc định của trình duyệt (`appearance-none [-webkit-appearance:none] [-moz-appearance:none] bg-none`), chỉ hiển thị duy nhất `ChevronDownIcon` của `Lucide`.
4. **Cải thiện responsive ở `/batches/[batchId]`:** Bảo đảm header và thanh 6 bước không gây tràn ngang toàn trang ở độ rộng ~850–1024px (`min-w-0`, `flex-wrap`).

---

### Pha 5 — Cập nhật kiểm thử tự động & Cổng kiểm chứng

1. Cập nhật `frontend/tests/browser.mjs`:
   - Trong `login(user)`: đổi `await p.waitForURL("**/batches")` thành `await p.waitForURL("**/batches/overview")`, kiểm tra `await see("Bảng điều khiển")`, chụp `02-dashboard.png` (với `COOP_01`), sau đó bấm mục Sidebar `Quản lý lô rau` (hoặc điều hướng `/batches`) để tiếp tục toàn bộ chuỗi kiểm thử `TC-01`–`TC-12` hiện có.
   - Đảm bảo phần kiểm thử lọc `OVERRIDE_FLAGGED` trên `/batches` vẫn chạy đạt 100%.
2. **Cổng kiểm chứng bắt buộc trước khi bàn giao:**
   - Chạy `pnpm --dir frontend build` biên dịch thành công, 0 lỗi TypeScript/Next.js.
   - Chạy kiểm thử trình duyệt (trên cổng ứng dụng đang chạy) đạt 100% không có `pageerror` hay lỗi console.
   - Kiểm tra trực quan cả 3 tài khoản (`COOP_01`, `SOCHE_A`, `REG_01`) tại `/batches/overview` và `/batches`:
     - Đăng nhập xong vào thẳng `/batches/overview`.
     - Sidebar hiển thị đúng 3 nhóm, badge khớp số liệu thật, thu gọn icon không bị lòi chữ ở footer.
     - 4 thẻ KPI, Sơ đồ luồng tương tác và 2 biểu đồ cột/tròn hiển thị rõ nét, không tràn khung, bấm vào thẻ/nút sơ đồ lọc đúng dữ liệu trên `/batches`.
     - Breadcrumb trên `/batches/[batchId]` hiện đúng mã lô; ô `Loại chứng nhận` chỉ có 1 mũi tên; ô `Tìm mã lô` trống mặc định.
