# Hướng dẫn bàn giao triển khai cho Hermes — GreenTrace AI

Tài liệu này là điểm khởi đầu để **Hermes** triển khai hoàn thiện ứng dụng web **GreenTrace AI** (*Ứng dụng công nghệ blockchain và AI nhằm truy xuất nguồn gốc và phân loại chất lượng rau củ*) chạy thực tế trên `localhost`.

---

## 1. Thứ tự bắt buộc đọc tài liệu trước khi viết mã

1. [specs/functional-spec.md](./specs/functional-spec.md) — **Hợp đồng chức năng & tiêu chí nghiệm thu (`UC-01`–`UC-11`, `TC-01`–`TC-12`)**. Không thêm chức năng ngoài phạm vi, không bỏ sót bất kỳ kịch bản kiểm thử nào.
2. [specs/design.md](./specs/design.md) — **Kiến trúc kỹ thuật, bảng cổng `localhost`, mạng Hyperledger Fabric 2.5 LTS, 8 hàm Chaincode, schema PostgreSQL, hợp đồng REST API và quy chuẩn UI dựng sẵn**.
3. [specs/ai-spec.md](./specs/ai-spec.md) — **Đặc tả tập dữ liệu, huấn luyện mô hình CNN thật, sinh ảnh Grad-CAM, API phân loại và xuất số liệu thực nghiệm**.
4. [specs/plan.md](./specs/plan.md) — **Lộ trình triển khai 6 pha (`Pha 0` đến `Pha 5`), lệnh kiểm chứng bắt buộc sau mỗi pha và danh sách đầu ra cần thu thập cho Chương 4 báo cáo**.
5. [specs/demo-scenarios.md](./specs/demo-scenarios.md) — **Bộ dữ liệu mẫu thật (`seed-demo`), bộ ảnh mẫu `specs/demo-images/`, script `tamper-demo`/`restore-demo` và kịch bản demo thuyết trình 5 phút**.
6. [specs/ui-upgrade-plan.md](./specs/ui-upgrade-plan.md) — **Kế hoạch nâng cấp giao diện trực quan & Sidebar phân vai (`frontend/`): Bảng điều khiển `/batches/overview`, sơ đồ luồng tương tác, biểu đồ dữ liệu thật (`shadcn/ui Chart`), Sidebar 3 nhóm**.
7. [specs/trace-and-ux-plan.md](./specs/trace-and-ux-plan.md) — **Kế hoạch nâng cấp màn hình Tra cứu (`/trace` hỗ trợ giải mã QR thật), ưu tiên hiển thị Ảnh sản phẩm – Đánh giá ở `/trace/[batchId]`, chuẩn hóa nhãn dễ hiểu và sửa lỗi UI còn sót**.

---

## 2. Đợt nâng cấp hiện hành (Ưu tiên thực hiện)

Đọc và triển khai trọn bộ theo **[specs/trace-and-ux-plan.md](./specs/trace-and-ux-plan.md)** (chỉ sửa trong `frontend/`, không thay đổi Backend/Chaincode/AI Service; cập nhật đồng bộ `frontend/tests/browser.mjs`, rebuild Docker `frontend` nếu đang chạy trên cổng `3001`, và chạy đầy đủ cổng kiểm chứng trước khi báo cáo tổng kết).

---

## 3. Quy tắc không được vi phạm

1. **Sản phẩm thật 100%, cấm giả lập (No Mock):**
   - Bắt buộc chạy mạng **Hyperledger Fabric 2.5 LTS thật** trên Docker `localhost` (3 tổ chức `CoopOrg`, `SupplyOrg`, `RegulatorOrg`, 1 kênh `greentrace`, Orderer Raft, 3 Peer, 3 CouchDB, TypeScript Chaincode CCAAS). Không thay bằng mảng bộ nhớ hay cơ sở dữ liệu giả lập Blockchain.
   - Bắt buộc huấn luyện/fine-tune và chạy **mô hình CNN thật** (MobileNetV3) với trọng số lưu đĩa và ảnh Grad-CAM sinh thật từ mô hình. Cấm hardcode, random hoặc dựa vào tên tệp ảnh.
   - Bắt buộc dùng **IPFS (Kubo)** và **PostgreSQL 16** thật trên Docker `localhost`.
2. **Chỉ chạy trên `localhost`:** Không cấu hình deploy cloud, tên miền, máy chủ công khai hay HTTPS công khai.
3. **UI/UX dùng nguyên bản block/component dựng sẵn từ tác giả:**
   - Cài từ registry chính thức: `shadcn/ui` (nền, dashboard layout, login block) + Tailwind CSS 4 + `Lucide`, `ReUI` (data grid, filters, timeline, stepper), `coss ui` (form), `Kibo UI` (QR, dropzone).
   - Không tự thiết kế lại bố cục phức tạp, không thêm gradient neon hay hiệu ứng kiểu AI slop.
4. **Không chạm vào khu vực báo cáo học thuật:** Tuyệt đối không sửa hoặc xóa tệp trong `docs/`, `src/`, `assets/`, `skills/`, `output/` trong quá trình lập trình ứng dụng (ngoại trừ việc xuất báo cáo số liệu AI/ảnh chụp vào thư mục `specs/artifacts/` để cập nhật Chương 4 sau cùng).
5. **Chạy xuyên suốt và tự kiểm chứng từng pha:** Tự chạy đầy đủ cổng kiểm chứng của từng pha trong `specs/plan.md` (đạt mới chuyển sang pha tiếp theo), **không dừng lại hỏi hay báo cáo từng pha lẻ**; chỉ gửi **1 báo cáo tổng thể ngắn gọn** sau khi đã hoàn thiện và kiểm thử xong toàn bộ hệ thống (trừ khi gặp lỗi chặn không thể tự xử lý).
