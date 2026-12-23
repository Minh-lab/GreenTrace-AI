# Kết luận

Trước những bất cập song song về tính minh bạch dữ liệu truy xuất nguồn gốc và sự thiếu nhất quán trong phân loại chất lượng ngoại quan rau củ hiện nay, đề tài đã nghiên cứu giải pháp kết hợp công nghệ Blockchain liên minh, lưu trữ phân tán ngoài chuỗi và trí tuệ nhân tạo thị giác máy tính cho chuỗi cung ứng rau củ quy mô vừa và nhỏ. Các mục dưới đây tổng kết kết quả đạt được đối chiếu với mục tiêu đề ra ở Chương 1, phân tích ưu điểm, nhìn nhận thẳng thắn các hạn chế còn tồn tại và đề xuất hướng phát triển tiếp theo.

## Kết luận

Đối chiếu với bốn mục tiêu nghiên cứu đã xác định ở Chương 1, đề tài đã hoàn thành các nội dung tương ứng sau:

- **Đối với mục tiêu thứ nhất (hệ thống hóa cơ sở lý thuyết):** Tôi đã tổng hợp và hệ thống hóa nền tảng kiến thức về truy xuất nguồn gốc nông sản, công nghệ Blockchain liên minh (Hyperledger Fabric), kho lưu trữ tệp phân tán (IPFS), ứng dụng AI thị giác máy tính kèm kỹ thuật giải thích vùng tập trung (Grad-CAM) trong phân loại chất lượng rau củ, cùng khung pháp lý hiện hành tại Việt Nam và các nghiên cứu liên quan.
- **Đối với mục tiêu thứ hai (phân tích yêu cầu và thiết kế hệ thống):** Tôi đã phân tích đầy đủ các tác nhân, yêu cầu chức năng và phi chức năng, từ đó thiết kế kiến trúc hệ thống kết hợp Blockchain và AI cho chuỗi cung ứng rau củ quy mô vừa và nhỏ, bao gồm mô hình mạng ba tổ chức trên một kênh dùng chung (`greentrace`), cấu trúc phân tách dữ liệu trong chuỗi và ngoài chuỗi, bộ quy tắc kiểm soát trên hợp đồng thông minh và các luồng nghiệp vụ cốt lõi.
- **Đối với mục tiêu thứ ba (xây dựng ứng dụng web tham khảo):** Tôi đã thiết kế cấu trúc triển khai và tổ chức các thành phần của ứng dụng web thử nghiệm tích hợp mạng Hyperledger Fabric ba tổ chức, lưu trữ ngoài chuỗi (IPFS và PostgreSQL) và mô hình AI phân loại chất lượng ngoại quan nhằm minh họa và kiểm chứng khả năng vận hành của mô hình đề xuất.
- **Đối với mục tiêu thứ tư (kiểm thử và đánh giá giải pháp):** Tôi đã xây dựng kịch bản vận hành hoàn chỉnh cho lô rau VietGAP kèm tình huống thu hồi sự cố, thiết lập phương án kiểm thử mô hình AI, luồng nghiệp vụ và kiểm chứng toàn vẹn mã băm dữ liệu, đồng thời so sánh với phương thức truyền thống, đánh giá tính khả thi và phân tích thẳng thắn các giới hạn thực tế của giải pháp.

## Ưu điểm

Giải pháp kết hợp mạng Blockchain ba tổ chức với mô hình AI phân loại chất lượng ngoại quan mang lại nhiều giá trị thiết thực cho bài toán truy xuất và kiểm soát chất lượng rau củ:

- **Chuẩn hóa phân loại chất lượng và lưu giữ bằng chứng trực quan:** Mô hình AI hỗ trợ phân loại ngoại quan theo tiêu chuẩn thống nhất (Loại 1, Loại 2 và Loại bỏ) kèm bản đồ nhiệt Grad-CAM chỉ rõ vùng lỗi bề mặt, giúp giảm sự phụ thuộc vào cảm tính cá nhân và cung cấp ảnh đối chứng có khóa toàn vẹn cho từng lô hàng.
- **Kiểm soát chặt chẽ quy trình thông qua hợp đồng thông minh:** Các quy tắc nghiệp vụ cốt lõi được thực thi tự động trên sổ cái ba tổ chức, bao gồm yêu cầu xác nhận bàn giao hai bên, tự động chặn đóng gói các lô rau bị xếp Loại bỏ và tự động gắn cờ cảnh báo kèm lý do nếu nhân viên chỉnh sửa nâng hạng phân loại thủ công.
- **Tăng cường minh bạch và khả năng kiểm chứng cho người tiêu dùng:** Người mua chỉ cần dùng camera điện thoại quét mã QR trên bao bì để tra cứu toàn bộ hành trình lô rau, kết quả phân loại, hình ảnh đối chứng, giấy chứng nhận VietGAP và kết quả tự động đối chiếu toàn vẹn mã băm dữ liệu mà không cần cài ứng dụng riêng.
- **Hỗ trợ cơ quan kiểm định truy tìm nguồn gốc và thu hồi nhanh:** Khi phát hiện mẫu rau không bảo đảm an toàn thực phẩm, cơ quan kiểm định có thể truy ngược trực tiếp về đúng lô gốc và các điểm bán liên quan để phát lệnh thu hồi chính xác từng lô, tránh thu hồi tràn lan và đáp ứng nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN.
- **Giữ cách tiếp cận thực tế và khách quan về giới hạn công nghệ:** Đề tài phân tách rạch ròi giữa chất lượng ngoại quan bề mặt do AI đánh giá với tiêu chuẩn an toàn hóa sinh do cơ quan kiểm định xác nhận, tránh kỳ vọng sai lệch khi đưa công nghệ vào sản xuất nông nghiệp quy mô nhỏ.

## Hạn chế

Bên cạnh những kết quả đạt được, nghiên cứu vẫn còn bốn hạn chế chính cần được nhìn nhận thẳng thắn:

- **Rủi ro gian lận chọn mẫu ảnh và nhập liệu đầu vào:** Quá trình chụp ảnh mẫu phân loại vẫn phụ thuộc thao tác thủ công tại cơ sở sơ chế nên tồn tại nguy cơ chọn mẫu đẹp không đại diện hoặc tải ảnh không đúng với lô hàng thực tế; tương tự, độ chính xác của nhật ký canh tác ban đầu vẫn phụ thuộc phần lớn vào tính trung thực của người nhập liệu.
- **Phạm vi đánh giá của AI chỉ dừng ở ngoại quan bề mặt:** Mô hình thị giác máy tính không thể phát hiện dư lượng thuốc bảo vệ thực vật, kim loại nặng hay nhiễm khuẩn vi sinh bên trong rau củ, do đó không thể thay thế hoạt động kiểm nghiệm phòng thí nghiệm.
- **Tập dữ liệu hình ảnh rau củ còn giới hạn:** Dữ liệu huấn luyện và kiểm thử chưa bao phủ đầy đủ sự đa dạng về giống rau củ bản địa tại Việt Nam cũng như các điều kiện ánh sáng, góc chụp và bao bì phức tạp tại kho sơ chế ngoài thực tế.
- **Phạm vi thử nghiệm mới dừng ở quy mô nhỏ:** Ứng dụng web tham khảo chỉ được đánh giá trong môi trường thử nghiệm cục bộ, chưa triển khai chạy thử thực địa tại hợp tác xã hay hệ thống cửa hàng bán lẻ, chưa giải quyết triệt để nguy cơ sao chép tem mã QR vật lý và chưa có số liệu khảo sát thực tế về chi phí vận hành thương mại.

## Hướng phát triển

Từ các hạn chế nêu trên, tôi đề xuất năm hướng phát triển tiếp theo nhằm nâng cao độ tin cậy và khả năng ứng dụng thực tế của hệ thống:

- **Tích hợp camera tự động trên băng chuyền sơ chế:** Lắp đặt camera chụp ảnh tự động trực tiếp trên dây chuyền rửa và phân loại để giảm sự can thiệp chọn mẫu thủ công của nhân viên, bảo đảm hình ảnh phản ánh sát chất lượng thực tế của toàn bộ lô rau.
- **Mở rộng bộ dữ liệu ảnh rau củ đặc thù Việt Nam:** Thu thập, chuẩn hóa và gán nhãn bổ sung hình ảnh của nhiều loại rau ăn lá, củ quả bản địa trong điều kiện ánh sáng kho xưởng thực tế nhằm tăng độ chính xác và khả năng tổng quát hóa của mô hình AI.
- **Bổ sung cơ chế kiểm tra nhiều ảnh mẫu và chống trùng lặp ảnh:** Yêu cầu chụp nhiều mẫu ngẫu nhiên ở nhiều góc cho mỗi lô hàng, đồng thời áp dụng kỹ thuật kiểm tra ảnh trùng lặp và kiểm chứng thông tin thời gian chụp để hạn chế việc tái sử dụng ảnh cũ hoặc ảnh lấy từ nguồn bên ngoài.
- **Kết nối cảm biến IoT theo dõi chuỗi lạnh:** Tích hợp các cảm biến nhiệt độ, độ ẩm giá rẻ trên xe lạnh và kho bảo quản để tự động ghi nhận điều kiện bảo quản theo thời gian thực, giảm dần sự phụ thuộc vào nhập liệu thủ công.
- **Chuẩn hóa API đồng bộ với Cổng thông tin truy xuất nguồn gốc quốc gia:** Hoàn thiện giao diện lập trình ứng dụng theo chuẩn định danh và quy định hiện hành để sẵn sàng liên thông dữ liệu với Cổng thông tin truy xuất nguồn gốc sản phẩm, hàng hóa quốc gia, đồng thời tiến hành thí điểm thực địa tại hợp tác xã để đánh giá bài toán chi phí – lợi ích thực tế.
