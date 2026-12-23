# Tổng quan

Chương này trình bày bối cảnh an toàn thực phẩm, các bất cập trong truy xuất nguồn gốc và phân loại chất lượng rau củ hiện nay, từ đó nêu lý do kết hợp công nghệ Blockchain và trí tuệ nhân tạo (Artificial Intelligence, AI). Phần tiếp theo làm rõ phương pháp thực hiện, mục tiêu, đối tượng, phạm vi và cấu trúc của bài báo cáo.

## Giới thiệu vấn đề

An toàn thực phẩm và độ tươi ngon của rau củ tươi luôn là mối quan tâm trực tiếp của người tiêu dùng và cơ quan quản lý. Do thời gian bảo quản ngắn, dễ hư hỏng và phải đi qua nhiều khâu trung gian từ hợp tác xã (HTX), cơ sở sơ chế, vận chuyển đến điểm bán lẻ, việc kiểm soát nguồn gốc và chất lượng rau củ gặp nhiều khó khăn. Tại Việt Nam, Luật An toàn thực phẩm số 55/2010/QH12 đã quy định nghĩa vụ truy xuất nguồn gốc khi xảy ra sự cố, cùng với Quyết định số 100/QĐ-TTg và Thông tư số 02/2024/TT-BKHCN thúc đẩy áp dụng công nghệ số và mã phản hồi nhanh (Quick Response, QR) trong quản lý hàng hóa.

Trong thực tế, phần lớn chuỗi cung ứng rau củ quy mô vừa và nhỏ hiện tồn tại hai bất cập song song. Thứ nhất, thông tin nguồn gốc thường được ghi chép bằng sổ giấy, bảng tính rời rạc hoặc lưu trên cơ sở dữ liệu (CSDL) tập trung của một đơn vị duy nhất, khiến dữ liệu khó đồng bộ, dễ bị chỉnh sửa sau khi ghi và mất nhiều thời gian truy tìm khi xảy ra sự cố. Thứ hai, khâu phân loại chất lượng ngoại quan tại cơ sở sơ chế chủ yếu thực hiện thủ công bằng mắt thường, nên phụ thuộc nhiều vào cảm tính của từng nhân viên, thiếu tiêu chuẩn thống nhất và khó lưu lại bằng chứng khách quan cho các bên kiểm tra.

Trước các hạn chế trên, việc kết hợp công nghệ Blockchain và AI mang lại hướng tiếp cận phù hợp. Cụ thể, Blockchain giúp xây dựng sổ cái phân tán khó bị chỉnh sửa giữa các tổ chức tham gia, trong khi mô hình thị giác máy tính hỗ trợ phân loại chất lượng ngoại quan rau củ từ hình ảnh và lưu kèm bằng chứng trực quan vào hồ sơ lô hàng. Tuy nhiên, cả hai công nghệ đều có giới hạn nhất định về độ tin cậy dữ liệu đầu vào nên cần được thiết kế gắn với cơ chế xác nhận chéo và hậu kiểm rõ ràng.

## Phương pháp nghiên cứu

Để giải quyết bài toán đặt ra, tôi kết hợp bốn phương pháp sau:

- **Nghiên cứu tài liệu:** Tổng hợp các bài báo khoa học, tài liệu kỹ thuật chính thức của các nền tảng Blockchain, lưu trữ phân tán, thị giác máy tính và các văn bản pháp lý hiện hành về truy xuất nguồn gốc.
- **Phân tích và thiết kế hệ thống:** Xác định các nhóm tác nhân, yêu cầu nghiệp vụ cốt lõi, kiến trúc tích hợp Blockchain và AI, mô hình dữ liệu và các quy tắc kiểm soát trên hợp đồng thông minh.
- **Xây dựng hệ thống tham khảo:** Cài đặt ứng dụng web thử nghiệm tích hợp mạng Hyperledger Fabric, kho lưu trữ ngoài chuỗi và mô hình AI phân loại chất lượng rau củ nhằm kiểm chứng tính khả thi của mô hình thiết kế.
- **Kiểm thử và đánh giá thực nghiệm:** Đánh giá độ chính xác của mô hình AI trên tập dữ liệu kiểm thử, kiểm tra các luồng nghiệp vụ chính, xác minh khả năng phát hiện chỉnh sửa dữ liệu và phân tích khách quan các giới hạn của giải pháp.

## Mục tiêu, đối tượng và phạm vi nghiên cứu

Để bảo đảm đề tài bám sát bài toán thực tế và có căn cứ đối chiếu khi tổng kết, tôi xác định bốn mục tiêu cùng đối tượng và phạm vi thực hiện như sau.

### Mục tiêu nghiên cứu

Đề tài hướng tới bốn mục tiêu cụ thể:

- **Hệ thống hóa** cơ sở lý thuyết về truy xuất nguồn gốc rau củ, công nghệ Blockchain, lưu trữ ngoài chuỗi và ứng dụng AI thị giác máy tính trong phân loại chất lượng nông sản.
- **Phân tích yêu cầu và thiết kế** kiến trúc hệ thống kết hợp Blockchain và AI cho chuỗi cung ứng rau củ quy mô vừa và nhỏ, bao gồm mô hình ba tổ chức, cấu trúc dữ liệu, quy tắc hợp đồng thông minh và luồng nghiệp vụ cốt lõi.
- **Xây dựng ứng dụng web tham khảo** tích hợp mạng Hyperledger Fabric, lưu trữ ngoài chuỗi và mô hình AI phân loại chất lượng rau củ nhằm minh họa và kiểm chứng khả năng vận hành của thiết kế đề xuất.
- **Kiểm thử và đánh giá** chất lượng mô hình AI, mức độ đáp ứng nghiệp vụ, khả năng kiểm chứng toàn vẹn dữ liệu và làm rõ các giới hạn thực tế của giải pháp.

### Đối tượng và phạm vi nghiên cứu

- **Đối tượng nghiên cứu:** Quy trình truy xuất nguồn gốc và phân loại chất lượng ngoại quan trong chuỗi cung ứng rau củ quy mô vừa và nhỏ, gồm bốn nhóm tác nhân: hợp tác xã sản xuất, đơn vị sơ chế – đóng gói – phân phối, cơ quan kiểm định và người tiêu dùng.
- **Trong phạm vi nghiên cứu:** Tập trung vào nhóm sản phẩm rau củ tươi và các chức năng cốt lõi gồm quản lý lô hàng, bàn giao hai bên trên Blockchain, phân loại chất lượng ngoại quan bằng ảnh với AI, phát hành mã QR, gắn chứng nhận an toàn, thu hồi sự cố và tra cứu công khai có đối chiếu toàn vẹn dữ liệu.
- **Ngoài phạm vi nghiên cứu:** Không triển khai thương mại diện rộng, không thiết kế phần cứng cảm biến Internet vạn vật (IoT) chuyên dụng, không phát hiện dư lượng hóa chất hay vi sinh bên trong sản phẩm bằng hình ảnh và không mở rộng sang thịt, thủy sản hay thực phẩm chế biến sâu.

## Cấu trúc bài nghiên cứu

Nội dung báo cáo được tổ chức thành năm chương:

- **Chương 1. Tổng quan:** Trình bày bối cảnh, vấn đề cần giải quyết, phương pháp thực hiện, mục tiêu, đối tượng, phạm vi và cấu trúc của báo cáo.
- **Chương 2. Cơ sở lý thuyết:** Hệ thống hóa kiến thức về truy xuất nguồn gốc rau củ, công nghệ Blockchain, lưu trữ ngoài chuỗi, trí tuệ nhân tạo trong phân loại chất lượng rau củ và tổng quan các công trình nghiên cứu liên quan.
- **Chương 3. Phương pháp thực hiện:** Phân tích yêu cầu, thiết kế kiến trúc hệ thống tích hợp Blockchain và AI, mô hình mạng ba tổ chức, cấu trúc dữ liệu, quy tắc hợp đồng thông minh, luồng nghiệp vụ và cơ sở lựa chọn công nghệ.
- **Chương 4. Triển khai, đánh giá và thảo luận:** Trình bày quá trình cài đặt hệ thống tham khảo, kết quả huấn luyện mô hình AI, kết quả kiểm thử các kịch bản nghiệp vụ và bảo mật, kèm so sánh và thảo luận các giới hạn còn tồn tại.
- **Chương 5. Kết luận:** Tổng kết các kết quả đạt được đối chiếu với mục tiêu ban đầu, chỉ ra ưu điểm, hạn chế và đề xuất hướng phát triển tiếp theo.
