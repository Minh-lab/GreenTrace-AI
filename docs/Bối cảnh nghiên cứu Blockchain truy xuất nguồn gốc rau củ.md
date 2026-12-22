# Bối cảnh nghiên cứu: Blockchain truy xuất nguồn gốc rau củ

*Tài liệu bối cảnh (context) dùng làm nền cho toàn bộ bài nghiên cứu. Có thể dán nội dung này vào đầu mỗi cuộc trò chuyện với AI để giữ nhất quán.*

## 1. Thông tin chung

- **Môn học:** Chuyên đề phần mềm
- **Trường:** Đại học Thủy lợi
- **Loại bài:** Bài nghiên cứu (định hướng nghiên cứu, không xây dựng sản phẩm hoàn chỉnh)
- **Đề tài:** Blockchain truy xuất nguồn gốc rau củ
- **Quy mô:** Bài nghiên cứu cá nhân quy mô vừa và nhỏ (một sinh viên, thời gian một học kỳ, tập trung phân tích, thiết kế mức khái niệm và đánh giá)
- **Ngôn ngữ báo cáo:** Tiếng Việt, thuật ngữ chuyên ngành giữ nguyên tiếng Anh khi cần

## 2. Bối cảnh và vấn đề

### 2.1. Bối cảnh

Chuỗi cung ứng rau củ gồm nhiều khâu: sản xuất (nông trại, trang trại), sơ chế, chế biến, vận chuyển, phân phối, bán lẻ và người tiêu dùng. Mỗi khâu do một chủ thể khác nhau quản lý, dữ liệu thường nằm rải rác trong sổ sách giấy, file Excel hoặc hệ thống riêng của từng đơn vị.

### 2.2. Vấn đề cần giải quyết

- **Thiếu minh bạch:** người tiêu dùng khó kiểm chứng nguồn gốc, quy trình sản xuất của sản phẩm.
- **Dữ liệu phân mảnh, khó đối chiếu:** mỗi bên giữ một bộ dữ liệu riêng, không đồng bộ.
- **Dễ bị chỉnh sửa hoặc làm giả:** hệ thống truy xuất tập trung phụ thuộc vào một đơn vị quản trị, dữ liệu có thể bị sửa mà khó phát hiện; tem, mã QR có thể bị sao chép.
- **Truy vết chậm khi có sự cố:** khi xảy ra ngộ độc hoặc cần thu hồi sản phẩm, việc xác định lô hàng và nguồn gây ra mất nhiều thời gian.
- **Niềm tin giữa các bên:** các bên trong chuỗi không hoàn toàn tin tưởng nhau và không muốn phụ thuộc vào một trung gian duy nhất.

### 2.3. Vì sao xem xét Blockchain

Blockchain cung cấp sổ cái phân tán, chỉ ghi thêm (append-only), có tính bất biến và có thể kiểm chứng bởi nhiều bên. Các đặc tính này phù hợp với bài toán cần chia sẻ dữ liệu giữa nhiều chủ thể thiếu tin cậy lẫn nhau. Tuy nhiên, blockchain không phải giải pháp cho mọi bài toán, nên bài nghiên cứu cần đánh giá khách quan cả ưu điểm lẫn hạn chế.

## 3. Mục tiêu nghiên cứu

### 3.1. Mục tiêu chung

Nghiên cứu khả năng ứng dụng công nghệ Blockchain trong truy xuất nguồn gốc rau củ và đề xuất mô hình giải pháp ở mức khái niệm cho chuỗi cung ứng quy mô vừa và nhỏ.

### 3.2. Mục tiêu cụ thể

1. Tổng quan cơ sở lý thuyết về truy xuất nguồn gốc rau củ và công nghệ Blockchain.
2. Khảo sát, phân tích các giải pháp và nghiên cứu hiện có (trong và ngoài nước).
3. Phân tích yêu cầu của hệ thống truy xuất nguồn gốc cho chuỗi cung ứng nhỏ.
4. Đề xuất kiến trúc và luồng nghiệp vụ ở mức thiết kế (không triển khai thành sản phẩm hoàn chỉnh).
5. Đánh giá tính khả thi, lợi ích, rủi ro và hạn chế; đề xuất hướng phát triển.

## 4. Phạm vi nghiên cứu

### 4.1. Trong phạm vi

- Chuỗi cung ứng quy mô vừa và nhỏ tại Việt Nam (hợp tác xã, hộ nông dân, cơ sở sơ chế nhỏ, cửa hàng phân phối).
- Nhóm sản phẩm: rau củ (nông sản tươi, thời hạn bảo quản ngắn); nên chọn 1–2 loại rau củ cụ thể làm ví dụ minh họa trong báo cáo.
- Phân tích yêu cầu, thiết kế kiến trúc mức khái niệm, mô hình dữ liệu, luồng giao dịch.
- Có thể xây dựng bản mô phỏng hoặc prototype nhỏ để minh họa ý tưởng (không bắt buộc).
- Đánh giá định tính, so sánh các lựa chọn công nghệ.

### 4.2. Ngoài phạm vi

- Sản phẩm thương mại hoàn chỉnh, triển khai thực tế trên diện rộng.
- Tối ưu hiệu năng ở quy mô lớn, kiểm thử tải thực tế.
- Phát triển phần cứng IoT chuyên dụng (chỉ đề cập ở mức tích hợp khái niệm).
- Phân tích sâu về tài chính, thị trường tiền mã hóa.

## 5. Câu hỏi nghiên cứu

- **RQ1:** Những hạn chế của các hệ thống truy xuất nguồn gốc rau củ truyền thống là gì?
- **RQ2:** Blockchain giải quyết được những vấn đề nào, và không giải quyết được vấn đề nào, trong truy xuất nguồn gốc rau củ?
- **RQ3:** Loại blockchain nào (public, private hay consortium) và nền tảng nào phù hợp với chuỗi cung ứng quy mô vừa và nhỏ?
- **RQ4:** Dữ liệu nào nên lưu trên chuỗi (on-chain), dữ liệu nào nên lưu ngoài chuỗi (off-chain)?
- **RQ5:** Làm sao bảo đảm dữ liệu đầu vào đáng tin cậy (bài toán "garbage in, garbage out" hay bài toán oracle)?
- **RQ6:** Những rào cản về chi phí, kỹ thuật, pháp lý và chấp nhận của người dùng khi triển khai là gì?

## 6. Phương pháp nghiên cứu

- **Nghiên cứu tài liệu:** đọc bài báo khoa học, báo cáo, tài liệu kỹ thuật, quy định pháp lý liên quan.
- **Phân tích so sánh:** so sánh các nền tảng (ví dụ Ethereum, Hyperledger Fabric, các nền tảng khác) theo tiêu chí như quyền truy cập, chi phí, hiệu năng, mức độ phù hợp.
- **Phân tích và thiết kế hệ thống:** xác định tác nhân, yêu cầu chức năng và phi chức năng, vẽ sơ đồ (use case, kiến trúc, trình tự, ER).
- **Mô hình hóa / mô phỏng (tùy chọn):** minh họa luồng ghi nhận và truy xuất dữ liệu bằng smart contract mẫu hoặc sơ đồ.
- **Đánh giá:** phân tích SWOT hoặc ma trận ưu - nhược điểm, đánh giá khả thi.

## 7. Nội dung kỹ thuật cần làm rõ

### 7.1. Các tác nhân trong chuỗi

Nông dân / nhà sản xuất, cơ sở sơ chế - chế biến, đơn vị vận chuyển, nhà phân phối - bán lẻ, cơ quan kiểm định / quản lý, người tiêu dùng.

### 7.2. Dữ liệu cần truy xuất (gợi ý)

- Mã lô, giống, vùng trồng / cơ sở sản xuất, ngày gieo trồng - thu hoạch.
- Vật tư đầu vào (phân bón, thuốc bảo vệ thực vật), thời gian cách ly, nhật ký canh tác, chứng nhận (VietGAP, hữu cơ,...).
- Thông tin sơ chế, rửa, đóng gói, hạn sử dụng.
- Điều kiện vận chuyển và bảo quản (nhiệt độ, thời gian, địa điểm).
- Kết quả kiểm định chất lượng.

### 7.3. Kiến trúc đề xuất ở mức khái niệm

1. **Lớp thu thập dữ liệu:** nhập liệu thủ công qua ứng dụng, quét mã, cảm biến IoT (mức khái niệm).
2. **Lớp lưu trữ off-chain:** cơ sở dữ liệu hoặc lưu trữ phân tán (ví dụ IPFS) cho dữ liệu lớn như hình ảnh, tài liệu.
3. **Lớp Blockchain:** lưu giá trị băm (hash), sự kiện chính và trạng thái lô hàng; smart contract xử lý quy tắc nghiệp vụ và phân quyền.
4. **Lớp ứng dụng:** ứng dụng web / di động cho các bên tham gia và người tiêu dùng.
5. **Lớp truy xuất:** mã QR trên sản phẩm dẫn tới lịch sử hành trình của lô hàng.

### 7.4. Các vấn đề kỹ thuật cần thảo luận

- Lựa chọn loại blockchain và cơ chế đồng thuận.
- Thiết kế smart contract và quản lý định danh, phân quyền.
- Quyền riêng tư và bảo mật dữ liệu kinh doanh.
- Khả năng mở rộng, chi phí giao dịch, độ trễ.
- Tính toàn vẹn của dữ liệu đầu vào và liên kết giữa sản phẩm vật lý với dữ liệu số.
- Khả năng tích hợp với hệ thống hiện có.

## 8. Các hướng tham khảo (cần tự tra cứu và kiểm chứng)

*Lưu ý: danh sách dưới đây chỉ là gợi ý hướng tìm kiếm. Cần đọc nguồn gốc và trích dẫn chính xác, không dùng thông tin chưa kiểm chứng.*

- **Dự án / nền tảng thực tế:** IBM Food Trust (xây trên Hyperledger Fabric, có Walmart tham gia), VeChain, các dự án truy xuất tại Việt Nam.
- **Nền tảng kỹ thuật:** tài liệu của Hyperledger Fabric, Ethereum, IPFS.
- **Pháp lý Việt Nam:** Luật An toàn thực phẩm, các văn bản về truy xuất nguồn gốc sản phẩm (cần tra cứu bản hiện hành trên cổng thông tin pháp luật).
- **Từ khóa tìm bài báo:** "blockchain food traceability", "blockchain supply chain agri-food", "IoT blockchain food safety", "systematic literature review blockchain traceability".
- **Nguồn tìm kiếm:** Google Scholar, IEEE Xplore, ScienceDirect, Springer, MDPI.

## 9. Cấu trúc báo cáo dự kiến

1. Mở đầu (lý do chọn đề tài, mục tiêu, phạm vi, phương pháp)
2. Cơ sở lý thuyết (truy xuất nguồn gốc rau củ; Blockchain, smart contract, đồng thuận; IoT và off-chain storage)
3. Khảo sát các nghiên cứu và giải pháp liên quan
4. Phân tích yêu cầu và đề xuất mô hình giải pháp
5. Đánh giá, thảo luận (ưu điểm, hạn chế, thách thức, tính khả thi)
6. Kết luận và hướng phát triển
7. Tài liệu tham khảo

## 10. Kết quả kỳ vọng

- Bản tổng quan có hệ thống về hiện trạng và công nghệ.
- Mô hình kiến trúc và luồng nghiệp vụ ở mức khái niệm, kèm sơ đồ minh họa.
- Bảng so sánh các lựa chọn công nghệ và khuyến nghị cho chuỗi cung ứng nhỏ.
- Đánh giá thẳng thắn về giới hạn của blockchain và các rào cản triển khai.
- Đề xuất hướng nghiên cứu tiếp theo.

## 11. Ràng buộc và lưu ý

- Thời gian và nhân lực hạn chế, ưu tiên chiều sâu phân tích hơn là độ rộng.
- Không bắt buộc có sản phẩm; nếu làm prototype thì chỉ ở mức minh họa.
- Mọi số liệu, trích dẫn phải có nguồn rõ ràng; trình bày theo quy định trích dẫn của khoa / giảng viên.
- Giữ văn phong học thuật, trung lập, tránh khẳng định blockchain là giải pháp tuyệt đối.

## 12. Cách dùng tài liệu này với AI

Khi hỏi AI hỗ trợ, nên dán tài liệu này kèm yêu cầu cụ thể, ví dụ: "Dựa vào bối cảnh trên, hãy viết phần tổng quan tài liệu về..." hoặc "Hãy gợi ý sơ đồ use case cho các tác nhân ở mục 7.1". Cập nhật lại các mục (tên nhóm, giảng viên, sản phẩm minh họa, nền tảng đã chọn) khi nhóm đã quyết định.
