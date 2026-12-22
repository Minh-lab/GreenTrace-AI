# Tổng quan

## Giới thiệu vấn đề

An toàn thực phẩm đối với rau củ tươi luôn là mối quan tâm trực tiếp của người tiêu dùng và cơ quan quản lý. Khác với hàng hóa đóng gói lâu ngày, rau củ có thời gian bảo quản ngắn, dễ hư hỏng và trải qua nhiều khâu trung gian từ hộ nông dân, hợp tác xã (HTX), cơ sở sơ chế, vận chuyển đến điểm bán lẻ. Để bảo vệ sức khỏe cộng đồng, Luật An toàn thực phẩm số 55/2010/QH12 đã đặt ra nghĩa vụ truy xuất nguồn gốc khi xảy ra sự cố, đồng thời Quyết định số 100/QĐ-TTg và Thông tư số 02/2024/TT-BKHCN thúc đẩy áp dụng công nghệ số và mã phản hồi nhanh (Quick Response, QR) trong quản lý hàng hóa.

Tuy nhiên, phần lớn chuỗi cung ứng rau củ quy mô vừa và nhỏ hiện nay vẫn quản lý thông tin bằng sổ giấy, bảng tính rời rạc hoặc cơ sở dữ liệu (CSDL) tập trung do một đơn vị tự vận hành. Cách làm này khiến dữ liệu giữa các khâu thiếu đồng bộ, dễ bị chỉnh sửa mà đối tác khác khó kiểm chứng, đồng thời việc lần theo chứng từ để tìm nguyên nhân khi có sự cố mất nhiều ngày. Hệ quả là người mua khó tin tưởng vào thông tin xuất xứ, còn các cơ sở sản xuất sạch gặp khó khăn trong việc chứng minh chất lượng sản phẩm.

Trong bối cảnh đó, công nghệ Blockchain được xem xét như một hướng tiếp cận tiềm năng nhờ khả năng lưu trữ phân tán, khó thay đổi dữ liệu sau khi ghi và cho phép nhiều bên cùng kiểm tra lịch sử lô hàng.

## Phương pháp nghiên cứu

Để đạt được các mục tiêu đề ra, tôi kết hợp bốn phương pháp nghiên cứu sau:

- **Nghiên cứu tài liệu:** Thu thập, đọc và tổng hợp các bài báo khoa học trong và ngoài nước, tài liệu kỹ thuật chính thức của các nền tảng công nghệ (Blockchain, Hyperledger Fabric, Ethereum, Hệ thống Tệp Liên hành tinh – InterPlanetary File System (IPFS), chuẩn GS1) cùng các văn bản pháp lý hiện hành về truy xuất nguồn gốc.
- **Phân tích so sánh công nghệ:** Đối chiếu các loại mạng và nền tảng Blockchain dựa trên năm tiêu chí rõ ràng gồm mức độ tin cậy đa bên, chi phí vận hành, hiệu năng và độ trễ, khả năng bảo mật dữ liệu kinh doanh và mức độ phù hợp với quy mô chuỗi cung ứng nhỏ.
- **Phân tích và thiết kế hệ thống mức khái niệm:** Xác định các tác nhân và yêu cầu nghiệp vụ, sau đó mô hình hóa giải pháp thông qua biểu đồ ca sử dụng (Use Case), sơ đồ kiến trúc năm lớp, sơ đồ mô hình thực thể liên kết (ERD), sơ đồ tuần tự (Sequence Diagram) và sơ đồ tổ chức mạng liên minh.
- **Đánh giá định tính theo kịch bản và tiêu chí:** Xây dựng kịch bản minh họa vòng đời một lô rau cụ thể kèm tình huống thu hồi sự cố, đồng thời so sánh mô hình đề xuất với hệ thống truyền thống và đánh giá tính khả thi theo các nhóm tiêu chí về kỹ thuật, chi phí, pháp lý và mức độ chấp nhận của người dùng.

## Mục tiêu, đối tượng và phạm vi nghiên cứu

Để giữ cho các phân tích bám sát bài toán thực tế và có căn cứ đối chiếu khi tổng kết, tôi xác định rõ bốn mục tiêu cụ thể cùng đối tượng và phạm vi giới hạn của đề tài.

### Mục tiêu nghiên cứu

Bài nghiên cứu hướng tới bốn mục tiêu cụ thể sau:

- **Hệ thống hóa** cơ sở lý thuyết về truy xuất nguồn gốc rau củ, công nghệ Blockchain và các công nghệ bổ trợ gồm lưu trữ ngoài chuỗi (IPFS), mã QR và Internet vạn vật (Internet of Things, IoT).
- **Khảo sát và phân tích** các nền tảng Blockchain tiêu biểu cùng các công trình nghiên cứu liên quan nhằm làm rõ ưu điểm, hạn chế và yêu cầu cần giải quyết đối với chuỗi cung ứng rau củ quy mô vừa và nhỏ.
- **Phân tích yêu cầu và đề xuất** mô hình giải pháp ở mức thiết kế khái niệm, bao gồm kiến trúc năm lớp, mô hình dữ liệu kết hợp on-chain và off-chain, các hàm hợp đồng thông minh, luồng nghiệp vụ chính và cách tổ chức mạng liên minh phù hợp quy mô nhỏ.
- **Đánh giá** khả năng vận hành của mô hình đề xuất thông qua kịch bản minh họa lô rau cụ thể, so sánh với phương thức truyền thống và phân tích khách quan tính khả thi, giới hạn cũng như các rào cản triển khai thực tế.

### Đối tượng và phạm vi nghiên cứu

- **Đối tượng nghiên cứu:** Chuỗi cung ứng rau củ tươi quy mô vừa và nhỏ cùng sáu nhóm tác nhân tham gia gồm hộ nông dân hoặc HTX, cơ sở sơ chế và đóng gói, đơn vị vận chuyển, cửa hàng phân phối bán lẻ, cơ quan kiểm định quản lý và người tiêu dùng.
- **Trong phạm vi nghiên cứu:** Tập trung vào nhóm sản phẩm rau củ tươi (chọn lô rau cải ngọt sản xuất theo quy trình VietGAP làm ví dụ minh họa xuyên suốt), phân tích yêu cầu, thiết kế kiến trúc khái niệm, mô hình dữ liệu, luồng nghiệp vụ, lựa chọn công nghệ và đánh giá định tính theo kịch bản.
- **Ngoài phạm vi nghiên cứu:** Không phát triển phần mềm thương mại hoàn chỉnh, không triển khai chạy thật và kiểm thử hiệu năng diện rộng, không thiết kế phần cứng cảm biến IoT chuyên dụng (chỉ xét ở mức giao diện mở rộng khái niệm), không phân tích thị trường tiền mã hóa và không mở rộng sang nhóm thịt, thủy sản hay thực phẩm chế biến công nghiệp.
