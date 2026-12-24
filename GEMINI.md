---
description: Quy tắc làm việc, văn phong và ràng buộc kỹ thuật cho workspace dự án GreenTrace AI
---

# Quy tắc làm việc trong Workspace

## 1. Quy trình kiểm soát trước khi triển khai
- Với các yêu cầu **lớn, thay đổi kiến trúc, đổi hướng kỹ thuật hoặc triển khai phần mềm mới**, **không được triển khai ngay**; trước tiên phải trình bày:
  1. **Hướng triển khai:** ngắn gọn, dễ hiểu, rõ cấu trúc thay đổi và phạm vi ảnh hưởng.
  2. **Đánh giá & phản biện kỹ thuật:** bổ sung, cải thiện nếu ý tưởng hợp lý; chỉ rõ rủi ro, hạn chế hoặc đề xuất phương án tối ưu hơn nếu cần.
  Sau khi người dùng review và duyệt mới bắt đầu thực hiện.
- Với các câu hỏi thông thường, thao tác nhỏ hoặc **yêu cầu bổ sung đơn giản, đã rõ ý**, thực hiện ngay không cần hỏi duyệt lại.

## 2. Văn phong và trình bày
- Giao tiếp bằng tiếng Việt với văn phong **nghiêm túc, ngắn gọn, dễ hiểu, trực diện**; trình bày có cấu trúc rõ ràng.
- Hạn chế dùng nhiều ký hiệu, mũi tên hoặc tên biến mã nguồn trong đoạn giải thích ý tưởng; tránh khẩu ngữ, từ ngữ phóng đại hoặc mang tính quảng cáo.
- Chỉ dựng và xuất bản báo cáo Word/PDF mới khi có thay đổi nội dung báo cáo.

## 3. Ràng buộc phạm vi & kiến trúc sản phẩm (GreenTrace AI)
- **Mục tiêu sản phẩm:** Xây dựng ứng dụng web hoàn chỉnh, hoạt động thực tế (không làm bản mô phỏng/prototype/demo giao diện), chỉ tập trung các chức năng cốt lõi theo `GreenTrace-AI/specs/functional-spec.md`.
- **Môi trường vận hành:** Chỉ chạy trên `localhost`. Không triển khai production, không dùng máy chủ công khai, không cấu hình tên miền, HTTPS công khai hay hạ tầng cloud.
- **Stack bắt buộc (Phương án A — Full TypeScript + Python AI):**
  - **Blockchain:** Hyperledger Fabric `2.5 LTS` thật chạy trên Docker `localhost` (cơ chế CCAAS); 3 tổ chức (`CoopOrg`, `SupplyOrg`, `RegulatorOrg`); 1 channel (`greentrace`); Chaincode viết bằng TypeScript (`fabric-contract-api`); Backend NestJS (TypeScript) gọi qua `@hyperledger/fabric-gateway`.
  - **AI Service:** Python + FastAPI + PyTorch/ONNX (mô hình CNN gọn nhẹ như MobileNetV3 + Grad-CAM), huấn luyện trên tập dữ liệu thật, cấm giả lập/mock.
  - **Lưu trữ ngoài chuỗi:** PostgreSQL 16 + IPFS (Kubo) trên Docker `localhost`.
  - **UI/UX (bộ miễn phí, ưu tiên thành phần dựng sẵn từ tác giả):** Next.js (App Router) + Tailwind CSS 4 + `shadcn/ui` + `Lucide` làm nền; `ReUI` (data grid, filters, timeline, stepper); `coss ui` (form); `Kibo UI` (QR, dropzone). Ưu tiên cài và dùng nguyên bản block/template dựng sẵn của tác giả từng thư viện, tránh tự thiết kế hoặc tự tạo UI mới, tránh giao diện kiểu AI slop.
- **Cài đặt môi trường:** Chủ động tự cài đặt các công cụ, thư viện và stack cần thiết trên máy (sau khi người dùng duyệt hướng triển khai).
