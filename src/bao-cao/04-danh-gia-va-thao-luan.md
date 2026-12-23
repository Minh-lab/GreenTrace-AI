# Kết quả đánh giá và thảo luận

## Kịch bản kiểm chứng trên ứng dụng web thử nghiệm

Xét kịch bản vận hành một lô rau cải ngọt VietGAP trên ứng dụng web tham khảo qua các chặng chính: Hợp tác xã tạo lô và ghi nhật ký canh tác → Cơ quan kiểm định gắn chứng nhận vùng trồng → Hợp tác xã bàn giao sang Đơn vị sơ chế – đóng gói – phân phối với xác nhận hai bên khớp đúng danh tính đơn vị nhận → Tại khâu sơ chế, nhân viên tải ảnh mẫu lên dịch vụ AI để phân loại chất lượng ngoại quan thành **Loại 1**, **Loại 2** hoặc **Loại bỏ** kèm bản đồ nhiệt **Grad-CAM**, ghi kết quả và mã băm lên kênh dùng chung `greentrace` → Đóng gói, phát hành tem mã QR cho người tiêu dùng quét tra cứu và tự động đối chiếu toàn vẹn mã băm.

Kịch bản đồng thời kiểm chứng ba cơ chế bảo vệ cốt lõi: (1) nếu lô rau bị AI đánh giá **Loại bỏ**, hợp đồng thông minh tự động khóa lô và chặn tiếp tục phân phối; (2) nếu nhân viên sửa nâng hạng cao hơn kết quả AI, bản ghi lưu lý do giải trình kèm cờ cảnh báo rõ ràng trên sổ cái; (3) khi cơ quan kiểm định phát hiện mẫu vượt ngưỡng dư lượng hóa chất và kích hoạt lệnh thu hồi, toàn bộ gói thuộc lô sự cố lập tức bị khóa bán và hiển thị cảnh báo đỏ khi quét mã QR mà không ảnh hưởng các lô đạt chuẩn khác.

## So sánh, tính khả thi và giới hạn

Table: So sánh mô hình đề xuất với hệ thống truy xuất truyền thống {#tbl:so-sanh-truyen-thong}
| Tiêu chí | Sổ giấy / Excel | CSDL tập trung | Mô hình đề xuất (Fabric 2.5 LTS + AI + IPFS/PostgreSQL + QR) |
|---|---|---|---|
| Minh bạch & chống sửa | Rất thấp, rời rạc | Trung bình; quản trị viên sửa được | Cao, ba tổ chức đồng bộ và khóa bằng mã băm |
| Đánh giá chất lượng ngoại quan | Thủ công, cảm quan | Lưu kết quả rời rạc, thiếu bằng chứng | Phân loại AI (Loại 1, Loại 2, Loại bỏ) kèm ảnh Grad-CAM |
| Tốc độ truy tìm & khóa lô | Rất chậm (nhiều ngày) | Nhanh nhưng dễ đứt đoạn giữa các khâu | Rất nhanh theo mã lô; tự động khóa lô không đạt hoặc thu hồi |
| Kiểm soát gian lận đầu vào | Rất thấp | Phụ thuộc kiểm tra nội bộ | Xác nhận hai bên đúng danh tính và gắn cờ khi sửa nâng hạng AI |
| Chi phí & vận hành | Rất thấp / Đơn giản | Trung bình | Cao hơn, cần liên minh ba tổ chức chia sẻ hạ tầng |

- **Tính khả thi:** Toàn bộ ngăn xếp công nghệ đều là mã nguồn mở và tương thích Thông tư số 02/2024/TT-BKHCN [@tt02_2024]. Do rau củ có biên lợi nhuận mỏng, mô hình khả thi về kinh tế khi **chia sẻ chi phí hạ tầng giữa ba nhóm tổ chức** và **ưu tiên phân khúc rau sạch, VietGAP** [@pham2020; @behnke2020; @tasic2025].
- **Giới hạn của AI và điểm yếu đầu vào:** AI thị giác máy tính chỉ đánh giá **chất lượng ngoại quan bề mặt**, không phát hiện được dư lượng hóa chất, thuốc bảo vệ thực vật hay vi sinh vật bên trong. Đồng thời, khâu đầu vào vẫn tồn tại rủi ro người vận hành **chọn riêng mẫu rau đẹp để chụp đại diện** hoặc **tải lên ảnh giả mạo không đúng lô thực tế** [@caldarelli2020].
- **Ba lớp kiểm soát chéo:** Để giảm thiểu rủi ro trên, giải pháp áp dụng đồng thời: (1) *Lớp kỹ thuật và giải thích AI* (lưu bất biến ảnh gốc, Grad-CAM và mã băm; tự động khóa lô Loại bỏ; gắn cờ khi sửa nâng hạng AI); (2) *Lớp đối chứng hai bên* (bên nhận kiểm tra hàng thực tế và đối chiếu hạng chất lượng trước khi ký nhận khớp danh tính); (3) *Lớp hậu kiểm độc lập* (cơ quan kiểm định lấy mẫu kiểm nghiệm hóa chất đột xuất, ưu tiên thanh tra các lô có cờ cảnh báo và kích hoạt thu hồi kịp thời).
- **Giới hạn đánh giá:** Kết quả hiện dừng ở kiểm chứng kiến trúc và luồng nghiệp vụ trên ứng dụng web thử nghiệm chạy cục bộ; chưa thực hiện đo hiệu năng tải mạng thực địa, chưa khảo sát chi phí thực tế tại HTX và không công bố các chỉ số độ chính xác hay thông lượng chưa qua thực nghiệm.
