# Đánh giá tính khả thi, giới hạn và hướng phát triển

## Tính khả thi

- Toàn bộ thành phần lõi (Hyperledger Fabric 2.5 LTS, IPFS, PostgreSQL và mô hình AI gọn nhẹ) đều là mã nguồn mở, không tốn phí bản quyền hay phí tiền mã hóa.
- **Mô hình chia sẻ hạ tầng giữa ba tổ chức:** Hợp tác xã, Đơn vị sơ chế – đóng gói – phân phối và Cơ quan kiểm định cùng vận hành mạng trên kênh `greentrace`; hộ nông dân chỉ sử dụng giao diện web gọn nhẹ, không phải tự đầu tư máy chủ.
- Phù hợp triển khai trước cho phân khúc rau sạch, rau VietGAP có giá trị gia tăng tốt hơn rau thông thường.

## Giới hạn thực tế và ba lớp kiểm soát chéo

- **Giới hạn của AI:** AI thị giác máy tính chỉ đánh giá được **chất lượng ngoại quan bề mặt** (màu sắc, độ tươi, vết dập, héo úa), hoàn toàn **không phát hiện được dư lượng hóa chất, thuốc bảo vệ thực vật hay vi sinh vật bên trong**.
- **Điểm yếu dữ liệu đầu vào:** Blockchain không tự ngăn được gian lận vật lý ngoài đời thực như **chọn riêng mẫu rau đẹp để chụp đại diện**, **tải lên ảnh giả mạo không đúng lô**, trộn rau hoặc sao chép tem QR.
- **Ba lớp kiểm soát chéo:** (1) *Kỹ thuật và giải thích AI* (lưu bất biến ảnh gốc, Grad-CAM và mã băm; tự động khóa lô Loại bỏ; gắn cờ cảnh báo khi sửa nâng hạng AI); (2) *Đối chứng hai bên* (đơn vị nhận kiểm tra thực tế và đối chiếu hạng chất lượng trước khi ký xác nhận khớp danh tính); (3) *Hậu kiểm độc lập* (cơ quan kiểm định lấy mẫu kiểm nghiệm hóa chất đột xuất, ưu tiên thanh tra các lô có cờ cảnh báo và thu hồi kịp thời trên sổ cái).

## Phạm vi hiện tại và hướng phát triển

- Hệ thống hiện dừng ở mức **ứng dụng web tham khảo chạy cục bộ** để kiểm chứng kiến trúc và các quy tắc nghiệp vụ; chưa đo hiệu năng tải thực địa hay huấn luyện mô hình AI trên tập ảnh thực tế quy mô lớn.
- **Hướng phát triển:** Thu thập dữ liệu ảnh rau củ thực địa để nâng độ ổn định của AI, đo kiểm hiệu năng mạng thực tế, tích hợp tem chống bóc hoặc mã QR động, cảm biến nhiệt độ xe lạnh và cổng kết nối hệ thống truy xuất quốc gia.

![Biểu đồ usecase tổng quát của hệ thống](../../assets/minh-hoa/chuong-3/usecase.png){#fig:usecase width=13}
