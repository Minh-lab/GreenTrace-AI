# Ghi chú tổng hợp các hạn chế của hệ thống (phục vụ Slide thuyết trình)

Tài liệu này tổng hợp đầy đủ các hạn chế đã nêu trong toàn bộ workspace (`src/chapters/`, `src/bao-cao/`, `src/bao-cao-trinh-bay/`, `specs/`) và biên tập sẵn theo định dạng ngắn gọn để đưa trực tiếp lên slide.

---

## 1. Nội dung gợi ý đưa lên Slide (4 nhóm ý chính)

### Slide: Hạn chế hiện tại của hệ thống

1. **Giới hạn của AI thị giác máy tính**
   - Chỉ đánh giá chất lượng ngoại quan bề mặt (màu sắc, độ tươi, vết dập, héo úa); **không phát hiện được dư lượng thuốc bảo vệ thực vật, kim loại nặng hay vi sinh bên trong**.
   - Độ chính xác phụ thuộc ánh sáng, góc chụp và phông nền; tập dữ liệu mở mới tập trung vào 4 loại rau củ phổ biến, chưa bao phủ đa dạng rau ăn lá bản địa Việt Nam.

2. **Rủi ro dữ liệu đầu vào (Bài toán Oracle) và gian lận vật lý**
   - Blockchain chỉ chống sửa đổi **sau khi dữ liệu đã ghi**, không tự kiểm chứng được tính trung thực khi nhập liệu ban đầu (như ngày phun thuốc, thời gian cách ly, nhiệt độ bảo quản).
   - Chưa triệt tiêu được gian lận ngoài đời thực: chọn riêng mẫu đẹp để chụp đại diện, tải ảnh không đúng lô, trộn rau không rõ nguồn gốc hoặc sao chép tem mã QR vật lý.

3. **Mức độ tự động hóa và tích hợp còn hạn chế**
   - Chưa tích hợp cảm biến IoT tự động đo nhiệt độ xe lạnh hay camera tự động trên băng chuyền sơ chế để giữ chi phí thấp cho chuỗi nhỏ.
   - Bản cài đặt hiện tinh gọn ở 3 tổ chức trên 1 kênh dùng chung; chưa tích hợp sẵn phần mềm quản lý của siêu thị, HTX hay kết nối trực tiếp Cổng thông tin truy xuất nguồn gốc quốc gia.

4. **Phạm vi thử nghiệm và rào cản triển khai thực tế**
   - Hệ thống dừng ở ứng dụng web tham khảo chạy cục bộ (`localhost`), chưa chạy thử thực địa tại HTX và điểm bán lẻ.
   - Chưa có số liệu đo hiệu năng chịu tải quy mô lớn đa máy chủ và chưa khảo sát bài toán chi phí thương mại thực tế; rau củ biên lợi nhuận mỏng nên đòi hỏi chia sẻ hạ tầng ở cấp liên minh và thay đổi thói quen ghi chép của nông dân.

---

## 2. Bản rút gọn tối đa (khi chỉ có 1 slide ít chữ)

- **AI chỉ kiểm tra ngoại quan:** Không thay thế xét nghiệm dư lượng hóa chất hay vi sinh; dữ liệu ảnh rau củ Việt Nam còn hạn chế.
- **Rủi ro đầu vào và gian lận vật lý:** Chọn mẫu chụp không đại diện, khai sai nhật ký ban đầu, trộn rau hoặc sao chép tem mã QR.
- **Phụ thuộc nhập liệu thủ công:** Chưa gắn cảm biến IoT theo dõi chuỗi lạnh hay camera tự động trên dây chuyền sơ chế.
- **Quy mô thử nghiệm cục bộ:** Mới kiểm chứng trên môi trường `localhost`, chưa đo tải thực địa và chưa đánh giá chi phí vận hành thương mại.

---

## 3. Ghi chú đối đáp phản biện (Hạn chế — Đã giảm thiểu — Hướng khắc phục)

| Hạn chế | Cách hệ thống hiện tại giảm thiểu | Hướng phát triển tiếp theo |
| :--- | :--- | :--- |
| AI không phát hiện hóa chất bên trong | Tách bạch thẻ phân loại ngoại quan AI với thẻ chứng nhận VietGAP/kiểm nghiệm trên trang tra cứu | Duy trì hậu kiểm đột xuất của cơ quan kiểm định kết hợp thu hồi nhanh trên sổ cái |
| Chọn mẫu đẹp chụp đại diện hoặc sửa hạng AI | Lưu bất biến ảnh gốc + Grad-CAM; khóa lô Loại bỏ; gắn cờ cảnh báo khi nhân viên nâng hạng thủ công | Gắn camera chụp tự động trên băng chuyền; chụp nhiều mẫu ngẫu nhiên và kiểm tra ảnh trùng lặp |
| Gian lận bàn giao và trộn thêm rau | Xác nhận bàn giao hai bên khóa đích danh đơn vị nhận; chặn đóng gói vượt quá khối lượng thu hoạch | Bổ sung tem chống bóc hoặc mã QR định danh theo từng gói |
| Nhập tay nhiệt độ và dữ liệu canh tác | Thiết kế biểu mẫu gọn nhẹ, xác nhận chéo giữa bên giao và bên nhận | Tích hợp cảm biến IoT nhiệt độ, độ ẩm giá rẻ cho xe lạnh và kho bảo quản |
| Tập dữ liệu AI và phạm vi thử nghiệm nhỏ | Dùng học chuyển giao trên mô hình gọn nhẹ chạy ổn định trên CPU phổ thông | Thu thập dữ liệu ảnh rau củ bản địa trong điều kiện kho thực tế; thí điểm thực địa tại HTX và chuẩn hóa API kết nối Cổng quốc gia |

---

## 4. Nguồn đối chiếu trong workspace

- `src/chapters/01-tong-quan.md` — Phạm vi ngoài nghiên cứu.
- `src/chapters/02-co-so-ly-thuyet.md` — Giới hạn của Blockchain (mục 2.2.4), bài toán Oracle (mục 2.3.3), giới hạn của AI thị giác máy tính (mục 2.5.2).
- `src/chapters/04-danh-gia-va-thao-luan.md` — Tính khả thi (mục 4.3) và Thảo luận 3 giới hạn thực tế (mục 4.4).
- `src/chapters/05-ket-luan.md` — 4 hạn chế chính và 5 hướng phát triển.
- `src/bao-cao-trinh-bay/04-danh-gia-va-huong-phat-trien.md` — Giới hạn thực tế và ba lớp kiểm soát chéo.
- `specs/ai-spec.md` & `specs/design.md` — Ràng buộc tập dữ liệu 4 loại rau củ, ánh xạ ngưỡng và mô hình 3 tổ chức trên 1 kênh dùng chung.
