# Tổng quan

Rau củ tươi có thời gian bảo quản ngắn và đi qua nhiều khâu trung gian từ sản xuất, sơ chế, phân phối đến tay người tiêu dùng. Dù Luật An toàn thực phẩm số 55/2010/QH12 [@luat_attp2010] và Thông tư số 02/2024/TT-BKHCN [@tt02_2024] yêu cầu truy xuất theo nguyên tắc "một bước trước – một bước sau", đa số chuỗi cung ứng quy mô vừa và nhỏ vẫn dùng sổ giấy hoặc cơ sở dữ liệu (CSDL) tập trung nên dữ liệu rời rạc, dễ bị sửa đổi và khó truy tìm khi xảy ra sự cố. Bên cạnh đó, khâu phân loại chất lượng rau củ hiện chủ yếu dựa vào cảm quan thủ công nên thiếu tính nhất quán và khó cung cấp bằng chứng kiểm chứng khách quan [@hassoun2023].

**Phạm vi và mục tiêu:**

- **Đối tượng:** Chuỗi cung ứng rau củ tươi quy mô vừa và nhỏ gồm ba nhóm tổ chức tham gia mạng sổ cái (Hợp tác xã, Đơn vị sơ chế – đóng gói – phân phối, Cơ quan kiểm định) và người tiêu dùng tra cứu công khai.
- **Trọng tâm:** Hệ thống hóa cơ sở lý thuyết về Blockchain liên minh (Hyperledger Fabric 2.5 LTS), lưu trữ ngoài chuỗi (IPFS, PostgreSQL) và AI thị giác máy tính phân loại chất lượng ngoại quan kèm bản đồ nhiệt giải thích vùng lỗi Grad-CAM; thiết kế kiến trúc và xây dựng ứng dụng web thử nghiệm trên môi trường cục bộ để kiểm chứng giải pháp.
- **Giới hạn:** Tập trung kiểm chứng luồng truy xuất nguồn gốc và đánh giá chất lượng ngoại quan trên ứng dụng web tham khảo cục bộ; không thay thế kiểm nghiệm dư lượng hóa chất, chưa đo hiệu năng tải thực địa và chưa mở rộng sang triển khai thương mại.
