# GreenTrace AI – giao diện cục bộ

Dùng Node 22, pnpm 10, Backend đã khởi động theo `../backend/API.md`, Edge đã cài đặt, Docker đang chạy. Từ thư mục `frontend/` trên Git Bash Windows:

```sh
export PATH="/c/Users/minhl/AppData/Local/GreenTrace/tools/node_modules/node-win-x64/bin:/c/Users/minhl/AppData/Local/GreenTrace/tools/node_modules/.bin:$PATH"
pnpm.cmd install --frozen-lockfile
pnpm.cmd build
pnpm.cmd start
```

Mở http://localhost:3000/login hoặc http://localhost:3000/trace/RC-COOP01-20261115-01. Nút chọn tài khoản điền thông tin, bấm Đăng nhập để xác thực. Token nằm trong sessionStorage của thẻ. Danh sách lọc sẵn `RC-` để không lẫn dữ liệu thử nghiệm: xóa từ khóa để xem tất cả lô thuộc quyền. Bên sơ chế có thể thử nhận trực tiếp theo mã kể cả khi mã không có trong danh sách. Với lô dưa chuột dùng `dua-tuoi.jpg`. QR chứa localhost nên mở trên máy chạy dịch vụ.

## Kiểm thử

Từ cửa sổ thứ hai với cùng PATH, `pnpm.cmd test` chạy Playwright Edge; có thể dùng `CHANNEL=chromium pnpm.cmd test` nếu Chromium của Playwright đã cài. Chỉ chạy với môi trường demo đã seed, lô `-02` còn chờ bàn giao. Không chạy đồng thời các bài thử khác sửa lô `-01`. Bài thử ghi ba lô thật `E2E-UI-...` vĩnh viễn trên Fabric, thử sai đơn vị trên `-02` nhưng chỉ nhận đúng trên lô mới. Thử sửa và khôi phục `-01` qua script backend trong `finally`; nếu buộc dừng tiến trình giữa hai bước, chạy `pnpm.cmd --dir ../backend demo:restore` rồi kiểm tra lại trạng thái xanh. Ảnh ghi vào `../specs/artifacts/screenshots/`.

## Nguồn giao diện

`registry-sources.json` liệt kê URL registry tác giả. Nhập JSON trực tiếp, ánh xạ alias về `@/`, thay placeholder biểu tượng bằng Lucide. Khối shadcn `login-01` và `sidebar-07` thay nội dung mẫu bằng các nghiệp vụ, tài khoản và điều hướng cục bộ. ReUI Data Grid + Filters dùng bản Radix tương thích shadcn; Stepper và Timeline theo registry mặc định. Form/Field từ coss ui; Dropzone và QR Code từ Kibo (lề QR 4 module để quét và in). Ảnh chứng cứ dùng IPFS Gateway; không cần tải font từ dịch vụ ngoài khi chạy.
