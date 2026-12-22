# Kết luận

Qua quá trình khảo sát tài liệu, phân tích yêu cầu, thiết kế mô hình ở mức khái niệm và đánh giá định tính theo kịch bản, bài nghiên cứu cho thấy mô hình Blockchain liên minh (Hyperledger Fabric) kết hợp kho lưu trữ ngoài chuỗi (IPFS) và tem mã QR là hướng tiếp cận phù hợp cho phân khúc rau sạch, rau VietGAP quy mô vừa và nhỏ, với điều kiện hạ tầng được chia sẻ ở cấp hợp tác xã, liên minh và đi kèm quy trình kiểm định thực tế. Các mục dưới đây tổng kết những giá trị thực tiễn đạt được, các hạn chế còn tồn tại và hướng phát triển tiếp theo của đề tài.

## Ưu điểm

Mô hình đề xuất mang lại nhiều lợi ích thiết thực và hỗ trợ giải quyết trực tiếp các bất cập trong chuỗi cung ứng rau củ quy mô vừa và nhỏ:

- **Tăng cường niềm tin và bảo vệ quyền lợi người tiêu dùng:** Người mua chỉ cần dùng camera điện thoại quét tem mã QR trên bao bì để tự kiểm tra nơi trồng, ngày thu hoạch, chứng nhận VietGAP đã đối chiếu toàn vẹn và nhận cảnh báo trực tiếp nếu lô rau nằm trong diện thu hồi.
- **Khắc phục tình trạng dữ liệu rời rạc và giữ bí mật kinh doanh cho đơn vị phân phối:** Cơ chế xác nhận bàn giao hai bên gắn trách nhiệm rõ ràng giữa khâu giao và khâu nhận tại mỗi chặng, trong khi việc tách kênh thương mại riêng giúp cửa hàng và hợp tác xã yên tâm bảo mật giá bán buôn cùng hợp đồng cung ứng.
- **Hỗ trợ cơ quan quản lý truy tìm và khoanh vùng thu hồi nhanh khi có sự cố:** Khi phát hiện mẫu rau không bảo đảm an toàn, cơ quan kiểm định có thể truy ngược trực tiếp về đúng lô gốc và danh sách điểm bán liên quan để thu hồi chính xác từng lô thay vì thu hồi tràn lan, đồng thời đáp ứng nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN.
- **Giữ cái nhìn thực tế và khách quan về giới hạn công nghệ:** Bài nghiên cứu làm rõ những vấn đề Blockchain giải quyết tốt và những điểm cần kết hợp thêm quy trình kiểm tra thực địa, giúp các đơn vị quy mô nhỏ tránh đầu tư dàn trải hoặc kỳ vọng sai lệch vào công nghệ.

## Hạn chế

Bên cạnh các giá trị đạt được, bài nghiên cứu vẫn còn bốn hạn chế chính:

- Thiết kế mới dừng ở mức mô hình khái niệm và đánh giá định tính qua kịch bản minh họa, chưa triển khai bản mẫu chạy thật để đo đạc tốc độ xử lý giao dịch hay độ trễ đồng bộ khối trên hạ tầng thực tế.
- Bài nghiên cứu chưa giải quyết triệt để lỗ hổng liên kết giữa sản phẩm vật lý và dữ liệu số khi xảy ra hành vi đánh tráo rau hoặc sao chép tem mã QR tĩnh ngoài thực tế.
- Độ chính xác của dữ liệu canh tác ban đầu vẫn phụ thuộc phần lớn vào tính trung thực của người nhập liệu thủ công do chưa có dữ liệu đo tự động từ cảm biến môi trường.
- Các nhận định về chi phí triển khai và khả năng chấp nhận công nghệ mới dựa trên tổng hợp tài liệu, chưa có số liệu khảo sát thực địa tại hợp tác xã và người tiêu dùng.

## Hướng phát triển

Tương ứng với từng hạn chế nêu trên, tôi đề xuất bốn hướng nghiên cứu và phát triển tiếp theo:

- Xây dựng một nguyên mẫu (prototype) thử nghiệm sử dụng Hyperledger Fabric, IPFS và ứng dụng di động tối giản để đo lường hiệu năng thực tế (thông lượng, độ trễ, dung lượng lưu trữ) trong điều kiện mạng quy mô nhỏ.
- Nghiên cứu tích hợp các biện pháp chống làm giả vật lý như tem mã QR động, tem vỡ chống bóc hoặc cơ chế kiểm tra đối chiếu tự động khối lượng thu hoạch và số lượng tem phát hành trong hợp đồng thông minh.
- Mở rộng tích hợp các thiết bị cảm biến IoT giá rẻ (đo nhiệt độ, độ ẩm trên xe lạnh và kho bảo quản) kết nối qua cổng thu thập ở Lớp 1 nhằm giảm dần sự phụ thuộc vào nhập liệu thủ công.
- Thực hiện khảo sát thực địa về bài toán chi phí – lợi ích tại một số hợp tác xã rau an toàn, đồng thời hoàn thiện chuẩn giao tiếp API để sẵn sàng đồng bộ dữ liệu với Cổng thông tin truy xuất nguồn gốc quốc gia.
