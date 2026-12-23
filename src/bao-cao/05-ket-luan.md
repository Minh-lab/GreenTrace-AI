# Kết luận

Mô hình kết hợp **Blockchain liên minh Hyperledger Fabric 2.5 LTS** (ba tổ chức trên kênh dùng chung `greentrace`), lưu trữ ngoài chuỗi **IPFS – PostgreSQL**, **tem mã QR** và **AI phân loại chất lượng ngoại quan kèm bản đồ nhiệt Grad-CAM** là hướng tiếp cận phù hợp cho phân khúc rau sạch, rau VietGAP quy mô vừa và nhỏ khi hạ tầng được chia sẻ ở cấp liên minh.

- **Ưu điểm:** Số hóa chuỗi cung ứng theo Thông tư số 02/2024/TT-BKHCN [@tt02_2024]; cài đặt rõ bốn quy tắc kiểm soát cốt lõi (xác nhận bàn giao hai bên đúng danh tính, tự động khóa lô không đạt chất lượng, gắn cờ cảnh báo khi sửa nâng hạng AI, đối chiếu toàn vẹn mã băm khi quét mã QR); bổ sung bằng chứng trực quan bằng Grad-CAM và khoanh vùng thu hồi nhanh.
- **Hạn chế:** Hệ thống hiện ở mức ứng dụng web tham khảo chạy cục bộ nên chưa có số liệu đo hiệu năng tải thực địa hay khảo sát chi phí triển khai thực tế; AI chỉ đánh giá ngoại quan, không thay thế kiểm nghiệm dư lượng hóa chất; vẫn cần kỷ luật vận hành để hạn chế chọn mẫu thiên lệch hoặc đánh tráo vật lý.
- **Hướng phát triển:** Thu thập bộ ảnh rau củ thực địa để cải thiện độ ổn định của mô hình AI theo nhiều chủng loại và điều kiện chiếu sáng; đánh giá hiệu năng mạng Blockchain thực tế; tích hợp tem chống bóc hoặc mã QR động, cảm biến nhiệt độ xe lạnh và cổng kết nối Cổng thông tin truy xuất nguồn gốc quốc gia.
