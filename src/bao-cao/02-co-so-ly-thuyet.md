# Kết quả tìm hiểu cơ sở lý thuyết

- **Blockchain liên minh với Hyperledger Fabric 2.5 LTS:** Blockchain là sổ cái phân tán liên kết khối bằng mã băm mật mã và chữ ký số [@nakamoto2008]. Trong các mô hình mạng, **Blockchain liên minh** trên **Hyperledger Fabric 2.5 LTS** phù hợp nhất cho chuỗi rau củ vì định danh tổ chức rõ ràng qua MSP, đồng thuận Raft gọn nhẹ, không phát sinh phí tiền mã hóa và hỗ trợ cài đặt quy tắc nghiệp vụ trực tiếp trong hợp đồng thông minh [@androulaki2018; @fabric_docs2025].
- **Lưu trữ kết hợp trên chuỗi và ngoài chuỗi:** Sổ cái chỉ lưu thông tin cốt lõi của lô rau, trạng thái, kết quả phân loại và mã băm đối chiếu. Ảnh rau củ, bản đồ nhiệt giải thích và phiếu chứng nhận lưu ngoài chuỗi trên **IPFS** [@benet2014] định danh bằng mã nội dung CID, kết hợp **PostgreSQL** lưu dữ liệu nghiệp vụ chi tiết và phục vụ tìm kiếm nhanh. Tem **mã QR** đáp ứng TCVN 13275:2020 được chọn làm phương án gắn nhãn chính nhờ chi phí thấp.
- **AI thị giác máy tính phân loại chất lượng và Grad-CAM:** Mạng nơ-ron tích chập gọn nhẹ như họ MobileNet kết hợp học chuyển giao cho phép phân loại độ tươi và khuyết tật ngoại quan nông sản hiệu quả trên cấu hình phổ thông [@howard2019; @gulzar2023; @amin2023]. Kỹ thuật **Grad-CAM** tạo bản đồ nhiệt làm nổi bật vùng ảnh hưởng đến quyết định của mô hình, giúp người vận hành và người mua kiểm chứng căn cứ phân loại thay vì phụ thuộc vào mô hình hộp đen [@selvaraju2017].
- **Bài toán dữ liệu đầu vào (Oracle):** Blockchain chỉ bảo vệ dữ liệu *sau khi đã ghi*, không tự xác thực được tính trung thực của thông tin hay hình ảnh đưa vào ban đầu [@caldarelli2020], do đó cần đi kèm cơ chế kiểm soát chéo trong quy trình vận hành.

Table: So sánh các nền tảng Blockchain cho truy xuất nguồn gốc {#tbl:so-sanh-nen-tang}
| Tiêu chí | Ethereum (mạng công khai) | Hyperledger Fabric 2.5 LTS | Hyperledger Sawtooth |
|---|---|---|---|
| Loại mạng | Công khai (Public) | Liên minh phân quyền (Consortium) | Liên minh / Tư nhân |
| Định danh & kiểm soát quyền | Ẩn danh; công khai toàn mạng | Định danh tổ chức qua MSP, phân quyền chặt | Khóa mạng; hệ sinh thái hạn chế hơn |
| Phí giao dịch | Phí gas biến động | Không có phí tiền mã hóa | Không có phí tiền mã hóa |
| Mức độ ứng dụng | Cao trong nghiên cứu | Rất cao trong chuỗi cung ứng [@kamath2018; @fabric_docs2025] | Trung bình, chủ yếu thử nghiệm |

- **Khoảng trống từ các công trình liên quan:** Nhiều nghiên cứu đi trước tập trung vào chuỗi lớn dùng RFID/IoT chi phí cao hoặc tách rời giữa truy xuất Blockchain và đánh giá chất lượng bằng AI [@feng2020; @behnke2020; @pham2020; @hassoun2023; @ellahi2024; @tasic2025]. Hướng kết hợp Hyperledger Fabric 2.5 LTS với AI phân loại ngoại quan có giải thích Grad-CAM, gắn trực tiếp các quy tắc kiểm soát nghiệp vụ và Thông tư số 02/2024/TT-BKHCN vào một ứng dụng web tham khảo gọn nhẹ vẫn cần được kiểm chứng cụ thể.
