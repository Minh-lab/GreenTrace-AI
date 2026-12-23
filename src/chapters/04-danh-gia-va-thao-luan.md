# Triển khai, đánh giá và thảo luận

Sau khi hoàn thiện thiết kế kiến trúc tích hợp Blockchain và trí tuệ nhân tạo (AI) ở Chương 3, chương này trình bày kịch bản vận hành minh họa và phương án kiểm thử trên ứng dụng web tham khảo. Từ đó, tôi đối chiếu mô hình đề xuất với phương thức truy xuất và phân loại truyền thống, đánh giá tính khả thi theo các khía cạnh kỹ thuật, pháp lý và tổ chức, đồng thời thảo luận thẳng thắn những giới hạn còn tồn tại của giải pháp.

## Kịch bản minh họa và phương án kiểm thử hệ thống tham khảo

Để làm rõ cách các thành phần Blockchain, kho lưu trữ ngoài chuỗi và mô hình AI phối hợp trong thực tế, tôi xây dựng kịch bản theo dõi một lô rau củ từ khâu canh tác đến tay người tiêu dùng kèm tình huống thu hồi sự cố, đồng thời xác định phương án kiểm thử trên ứng dụng web thử nghiệm.

### Bối cảnh lô rau minh họa

Kịch bản xét một lô **rau cải ngọt** sản xuất theo quy trình VietGAP tại một hợp tác xã (HTX) rau an toàn quy mô nhỏ, được cấp mã định danh `RC-HTX01-20261115-01` với tổng khối lượng thu hoạch 200 kg. Mô hình mạng liên minh gồm **ba tổ chức** cùng tham gia xác thực trên **một kênh dùng chung (`greentrace`)**:

- **Hợp tác xã sản xuất:** Gieo trồng, ghi nhật ký canh tác, thu hoạch và bàn giao lô rau nguyên liệu.
- **Đơn vị sơ chế – đóng gói – phân phối:** Tiếp nhận lô rau nguyên liệu, rửa sạch, chụp ảnh mẫu để mô hình AI phân loại chất lượng ngoại quan, đóng thành 400 gói (mỗi gói 0,5 kg) dán tem mã QR gắn với mã lô, vận chuyển bằng xe lạnh ở mức 6 °C trong 3 giờ và phân phối tới hai điểm bán lẻ.
- **Cơ quan kiểm định:** Xác thực và gắn giấy chứng nhận VietGAP cho vùng trồng, thực hiện lấy mẫu hậu kiểm đột xuất và phát lệnh thu hồi khi phát hiện sản phẩm không bảo đảm an toàn.

Bên cạnh ba tổ chức vận hành sổ cái, **người tiêu dùng** là tác nhân tra cứu công khai, chỉ cần quét mã QR trên gói rau bằng điện thoại thông minh để xem toàn bộ lịch sử lô hàng, kết quả phân loại chất lượng và trạng thái xác minh toàn vẹn dữ liệu. Toàn bộ hành trình của lô rau cùng luồng xử lý thu hồi khi có sự cố được khái quát ở hình @fig:luong-kich-ban-lo-rau.

![Sơ đồ luồng kịch bản minh họa lô rau cải ngọt VietGAP](../../assets/minh-hoa/chuong-4/luong-kich-ban-lo-rau.png){#fig:luong-kich-ban-lo-rau width=15}

### Diễn biến ghi nhận dữ liệu, phân loại chất lượng và xử lý sự cố thu hồi

Trong suốt hành trình của lô rau, hệ thống thực hiện sáu bước ghi nhận và tra cứu dữ liệu nối tiếp nhau theo đúng cơ chế phân tách dữ liệu trong chuỗi và ngoài chuỗi, xác nhận bàn giao hai bên và kiểm tra chất lượng bằng AI đã thiết kế ở Chương 3. Chi tiết thông tin xử lý tại từng bước được tổng hợp ở bảng @tbl:kich-ban-lo-rau.

Table: Minh họa chuỗi bản ghi sự kiện của lô rau cải ngọt {#tbl:kich-ban-lo-rau}
| Bước | Tác nhân thực hiện | Dữ liệu lưu ngoài chuỗi (IPFS và PostgreSQL) | Dữ liệu ghi và kiểm soát trên sổ cái (kênh greentrace) | Trạng thái lô |
|---|---|---|---|---|
| 1 | Hợp tác xã sản xuất | Nhật ký gieo trồng, danh mục vật tư canh tác, ảnh chụp vườn rau | Khởi tạo lô rau với mã lô, giống rau, ngày gieo, khối lượng dự kiến, mã băm SHA-256 nhật ký và mã CID ảnh | Đang canh tác |
| 2 | Cơ quan kiểm định | Bản quét PDF giấy chứng nhận VietGAP của vùng trồng | Gắn chứng nhận an toàn cho lô rau gồm loại chứng nhận, kết quả đạt và mã CID tệp PDF | Đang canh tác |
| 3 | Hợp tác xã sản xuất và Đơn vị sơ chế – đóng gói – phân phối | Ảnh thu hoạch 200 kg và biên bản giao nhận nguyên liệu | Hợp tác xã ghi sự kiện thu hoạch; đơn vị sơ chế đối chiếu thực tế và ký xác nhận bàn giao hai bên | Đã thu hoạch |
| 4 | Đơn vị sơ chế – đóng gói – phân phối (kết hợp mô hình AI) | Ảnh mẫu lô rau sau rửa, bản đồ nhiệt Grad-CAM khoanh vùng lỗi bề mặt và báo cáo phân loại chi tiết | Ghi nhận kết quả AI phân loại (Loại 1, Loại 2 hoặc Loại bỏ), độ tin cậy, mã CID ảnh mẫu và ảnh Grad-CAM; nếu nhân viên điều chỉnh nâng hạng thủ công, hợp đồng thông minh tự động gắn cờ cảnh báo kèm lý do | Đã phân loại |
| 5 | Đơn vị sơ chế – đóng gói – phân phối | Ảnh quy trình đóng 400 gói (0,5 kg), nhật ký nhiệt độ xe lạnh (6 °C trong 3 giờ) và danh sách tem QR | Hợp đồng thông minh tự động chặn đóng gói nếu lô xếp Loại bỏ; với lô đạt (Loại 1 hoặc Loại 2), ghi sự kiện đóng gói, liên kết 400 gói thành phẩm với mã lô gốc và cập nhật chặng phân phối | Đang phân phối |
| 6 | Người tiêu dùng | Tải nhật ký chi tiết, ảnh mẫu, ảnh Grad-CAM và bản quét VietGAP từ IPFS và PostgreSQL | Thực hiện truy vấn chỉ đọc lịch sử lô hàng qua mã QR (không tạo khối mới), đồng thời tính lại mã băm SHA-256 để đối chiếu toàn vẹn với mã băm lưu trên Blockchain | Đang phân phối |

Bảng @tbl:kich-ban-lo-rau cho thấy tại bước chuyển giao nguyên liệu (Bước 3), giao dịch chỉ hoàn tất khi có chữ ký xác nhận của cả bên giao và bên nhận. Ở Bước 4 và Bước 5, kết quả phân loại chất lượng ngoại quan từ mô hình AI không chỉ dừng ở mức tham khảo mà được liên kết trực tiếp với quy tắc kiểm soát trên hợp đồng thông minh: hệ thống tự động chặn đóng gói các lô bị xếp Loại bỏ, đồng thời ghi vết và gắn cờ cảnh báo minh bạch nếu nhân viên chủ động nâng hạng so với đề xuất của AI. Tại Bước 6, mỗi lượt quét mã QR của người tiêu dùng đều thực hiện kiểm tra đối chiếu mã băm giữa dữ liệu ngoài chuỗi và bản ghi trên sổ cái để bảo đảm hồ sơ chưa bị chỉnh sửa.

Giả sử sau 12 giờ bày bán, cơ quan kiểm định lấy mẫu đột xuất một gói rau tại cửa hàng thứ nhất và phát hiện dư lượng thuốc bảo vệ thực vật vượt ngưỡng cho phép. Thay vì lần dò sổ giấy qua từng trung gian, cán bộ kiểm tra chỉ cần quét mã QR trên gói rau để truy ngược trực tiếp mã lô `RC-HTX01-20261115-01` trên kênh `greentrace`, xác định chính xác hợp tác xã sản xuất, đơn vị sơ chế cùng số lượng gói đã phân phối tới cả hai điểm bán lẻ. Sau đó, cơ quan kiểm định kích hoạt lệnh thu hồi kèm mã băm biên bản kiểm nghiệm. Trạng thái lô hàng chuyển sang thu hồi, hệ thống phát cảnh báo ngừng bán đúng 400 gói thuộc lô này (tránh thu hồi nhầm các lô rau sạch khác trên cùng kệ) và hiển thị cảnh báo đỏ khi người tiêu dùng quét lại tem mã QR.

### Kế hoạch triển khai và đánh giá thực nghiệm trên hệ thống tham khảo

Để kiểm chứng khả năng vận hành của mô hình thiết kế, tôi xây dựng ứng dụng web thử nghiệm chạy trong môi trường cục bộ (`localhost`) tích hợp mạng Hyperledger Fabric ba tổ chức, kho lưu trữ tệp phân tán IPFS, cơ sở dữ liệu PostgreSQL và dịch vụ AI phân loại chất lượng rau củ. Quá trình đánh giá thực nghiệm trên hệ thống tham khảo được thiết kế gồm ba nội dung kiểm thử chính:

1. **Đánh giá mô hình AI phân loại chất lượng ngoại quan:** Đo lường chất lượng dự đoán của mô hình trên tập dữ liệu kiểm thử độc lập gồm ba nhóm nhãn (Loại 1, Loại 2 và Loại bỏ) thông qua các chỉ số độ chính xác tổng thể (Accuracy), độ chính xác theo lớp (Precision), độ nhạy (Recall), điểm F1 (F1-score) và ma trận nhầm lẫn (Confusion Matrix). Bên cạnh các chỉ số định lượng, tôi kiểm tra trực quan bản đồ nhiệt Grad-CAM trên các mẫu đại diện để xác nhận mô hình tập trung đúng vào vùng lá úa, dập nát hoặc đốm bệnh thay vì vùng nền ảnh.
   - **[CHỜ SỐ LIỆU THỰC NGHIỆM]:** Kết quả đo Accuracy, Precision, Recall, F1-score, ma trận nhầm lẫn và minh họa Grad-CAM sẽ được cập nhật sau khi hoàn tất huấn luyện và chạy đánh giá thực tế mô hình AI.
2. **Kiểm thử luồng nghiệp vụ và quy tắc hợp đồng thông minh:** Chạy kiểm thử toàn bộ quy trình lô rau trên giao diện ứng dụng web thử nghiệm từ khởi tạo lô, gắn chứng nhận VietGAP, xác nhận bàn giao hai bên, phân loại AI, đóng gói phát hành mã QR đến tra cứu công khai và kích hoạt thu hồi. Các tình huống biên được kiểm tra riêng gồm: cố tình đóng gói lô hàng bị AI phân loại là Loại bỏ để xác nhận hợp đồng thông minh từ chối giao dịch; thực hiện chỉnh sửa nâng hạng thủ công để xác nhận hệ thống lưu vết và gắn cờ cảnh báo; sử dụng tài khoản sai vai trò tổ chức để xác nhận cơ chế phân quyền.
   - **[CHỜ SỐ LIỆU THỰC NGHIỆM]:** Bảng tổng hợp kết quả đạt hoặc chưa đạt của từng kịch bản kiểm thử và ảnh chụp giao diện ứng dụng web thử nghiệm sẽ được bổ sung sau khi hoàn thiện cài đặt.
3. **Kiểm thử khả năng phát hiện chỉnh sửa dữ liệu ngoài chuỗi:** Tiến hành can thiệp chỉnh sửa trực tiếp nội dung một bản ghi nhật ký canh tác hoặc kết quả phân loại trong cơ sở dữ liệu PostgreSQL mà không cập nhật qua hợp đồng thông minh, sau đó mở trang tra cứu mã QR của lô hàng tương ứng. Hệ thống phải tự động tính lại mã băm SHA-256 của bản ghi hiện tại, phát hiện sai lệch so với mã băm gốc trên sổ cái Hyperledger Fabric và hiển thị cảnh báo lệch mã băm rõ ràng cho người tra cứu.
   - **[CHỜ SỐ LIỆU THỰC NGHIỆM]:** Kết quả kiểm thử và ảnh chụp màn hình cảnh báo lệch mã băm khi chỉnh sửa dữ liệu PostgreSQL sẽ được điền sau khi chạy thử nghiệm thực tế.

## So sánh với hệ thống truy xuất và phân loại truyền thống

Để đánh giá rõ giá trị gia tăng cũng như sự đánh đổi của giải pháp đề xuất, bảng @tbl:so-sanh-truyen-thong đối chiếu mô hình kết hợp Blockchain Hyperledger Fabric, IPFS, AI và mã QR với hai cách làm phổ biến hiện nay là ghi chép sổ giấy kết hợp phân loại thủ công và hệ thống cơ sở dữ liệu (CSDL) tập trung kết hợp phân loại thủ công.

Table: So sánh mô hình đề xuất với hệ thống truy xuất và phân loại truyền thống {#tbl:so-sanh-truyen-thong}
| Tiêu chí so sánh | Sổ giấy / Bảng tính và phân loại thủ công | Hệ thống CSDL tập trung và phân loại thủ công | Mô hình đề xuất (Hyperledger Fabric + IPFS + AI + QR) |
|---|---|---|---|
| Tính minh bạch xuyên chuỗi | Rất thấp, dữ liệu rời rạc theo từng khâu | Trung bình, phụ thuộc một đơn vị công bố | Cao, ba tổ chức cùng lưu bản sao đồng bộ trên kênh greentrace |
| Khả năng chống sửa đổi sau ghi | Rất thấp, dễ tẩy xóa hoặc thất lạc | Thấp, quản trị viên có thể tự ý sửa bản ghi | Cao, dữ liệu cốt lõi và mã băm cố định theo chuỗi khối |
| Tính khách quan trong phân loại chất lượng | Thấp, phụ thuộc hoàn toàn vào cảm tính người làm | Thấp, phần mềm chỉ ghi lại hạng do nhân viên tự chọn | Cao hơn nhờ mô hình AI phân loại thống nhất và tự động gắn cờ khi sửa nâng hạng |
| Bằng chứng ngoại quan theo lô | Không có hoặc lưu rời rạc, khó kiểm chứng | Có thể đính kèm ảnh nhưng dễ bị thay thế ngầm | Lưu ảnh mẫu cùng bản đồ nhiệt Grad-CAM trên IPFS và khóa toàn vẹn bằng mã băm |
| Tốc độ truy tìm khi có sự cố | Rất chậm (vài ngày đến cả tuần) | Nhanh nếu nhập đủ, nhưng dễ đứt đoạn giữa các bên | Rất nhanh nhờ truy vấn trực tiếp theo mã lô trên sổ cái chung |
| Phân quyền và bảo vệ dữ liệu | Quản lý nội bộ từng bên, thiếu chuẩn chung | Tập trung một đầu mối, rủi ro khi máy chủ bị xâm nhập | Phân quyền chặt theo định danh tổ chức; tách thông tin chi tiết ngoài chuỗi và kiểm chứng bằng mã băm |
| Chi phí và độ phức tạp vận hành | Rất thấp, dễ áp dụng thủ công | Trung bình (máy chủ và phần mềm tập trung) | Cao hơn do cần vận hành nhiều nút mạng, IPFS và dịch vụ AI |

Từ bảng @tbl:so-sanh-truyen-thong có thể thấy mô hình đề xuất cải thiện đồng thời hai khâu yếu nhất của chuỗi rau củ truyền thống: bảo đảm tính minh bạch, chống sửa đổi xuyên suốt chuỗi cung ứng và chuẩn hóa phân loại chất lượng ngoại quan kèm bằng chứng trực quan có thể kiểm chứng. Khả năng truy ngược nguồn gốc tức thời khi xảy ra sự cố cũng tương đồng với kết quả thực tế trong thí điểm của Walmart và IBM khi thời gian lần theo nguồn gốc nông sản rút ngắn từ khoảng 7 ngày xuống chỉ còn vài giây. Tuy nhiên, các ưu điểm này đi kèm chi phí hạ tầng và yêu cầu phối hợp vận hành cao hơn so với hệ thống tập trung thông thường, đòi hỏi phương án chia sẻ chi phí hợp lý giữa các tổ chức tham gia.

## Đánh giá tính khả thi

Để xem xét khả năng áp dụng mô hình thiết kế vào chuỗi cung ứng rau củ quy mô vừa và nhỏ tại Việt Nam, tôi đánh giá tính khả thi theo ba nhóm yếu tố: kỹ thuật và chi phí, pháp lý và tiêu chuẩn, cùng tổ chức và mức độ chấp nhận của người dùng.

### Khả thi về kỹ thuật và chi phí

Về mặt kỹ thuật, toàn bộ các thành phần cốt lõi trong mô hình đề xuất (Hyperledger Fabric, IPFS, PostgreSQL, mã QR và các thư viện học sâu mã nguồn mở) đều đã ổn định và không tốn phí bản quyền phần mềm. Nhờ tách hình ảnh, bản đồ nhiệt Grad-CAM và tài liệu PDF ra ngoài chuỗi, dung lượng mỗi giao dịch trên sổ cái rất nhỏ, không gây phình to dữ liệu mạng. Đối với khối AI, việc sử dụng kiến trúc mạng học sâu gọn nhẹ cho phép chạy suy luận phân loại ảnh trực tiếp trên cấu hình máy tính phổ thông tại cơ sở sơ chế mà không đòi hỏi phần cứng tăng tốc đồ họa chuyên dụng đắt tiền.

Tuy vậy, rào cản kinh tế lớn nhất vẫn nằm ở biên lợi nhuận thấp của mặt hàng rau củ tươi. Nếu mỗi hộ nông dân hoặc HTX nhỏ phải tự chi trả toàn bộ chi phí thiết bị, duy trì hạ tầng mạng và in tem mã QR riêng lẻ thì giá thành mỗi kilôgam rau sẽ tăng lên, khó cạnh tranh với rau bán lẻ truyền thống. Vì vậy, mô hình chỉ khả thi về tài chính khi áp dụng hai nguyên tắc: thứ nhất, đồng vận hành và chia sẻ hạ tầng qua liên minh ba tổ chức (HTX sản xuất, đơn vị sơ chế – phân phối và cơ quan kiểm định hoặc đơn vị hỗ trợ nông nghiệp địa phương); thứ hai, ưu tiên triển khai trước cho phân khúc rau sạch, rau VietGAP hoặc rau hữu cơ có giá trị gia tăng ổn định.

### Khả thi về pháp lý và tiêu chuẩn

Xét về khung pháp lý trong nước, mô hình đề xuất có mức độ tương thích cao với định hướng quản lý hiện hành. Cơ chế ghi nhận bắt buộc bên giao và bên nhận ở mỗi chặng bàn giao đáp ứng trực tiếp nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN và nghĩa vụ truy xuất khi xảy ra sự cố theo Điều 54 Luật An toàn thực phẩm số 55/2010/QH12. Bên cạnh đó, chủ trương khuyến khích ứng dụng mã QR, Blockchain và chuẩn định danh quốc tế trong Đề án 100 (Quyết định số 100/QĐ-TTg) tạo hành lang chính sách thuận lợi để các địa phương thí điểm mô hình liên minh truy xuất.

Khi mở rộng áp dụng vào thực tiễn sản xuất kinh doanh, lớp dịch vụ giao tiếp cần tuân thủ chặt cấu trúc mã truy vết theo TCVN 13274:2020, định dạng nhãn mã QR theo TCVN 13275:2020 và chuẩn kết nối dữ liệu với Cổng thông tin truy xuất nguồn gốc sản phẩm, hàng hóa quốc gia. Ngoài ra, giá trị pháp lý của bản ghi xác nhận trên Blockchain và kết quả phân loại AI khi phát sinh tranh chấp thương mại cần được quy định rõ trong thỏa thuận giữa các tổ chức thuộc liên minh.

### Khả thi về tổ chức và mức độ chấp nhận của người dùng

Yếu tố con người và quy trình vận hành thường quyết định mức độ thành công lâu dài hơn bản thân công nghệ. Trong chuỗi rau củ quy mô nhỏ, nhiều hộ nông dân quen ghi chép tay và còn hạn chế kỹ năng sử dụng phần mềm; nhân viên sơ chế cũng chịu áp lực lớn về thời gian đóng gói vào sáng sớm nên dễ bỏ qua các bước nhập liệu phức tạp.

Để giảm rào cản vận hành, mô hình đề xuất giao vai trò đầu mối quản lý tài khoản và nhật ký canh tác cho cán bộ kỹ thuật của HTX, đồng thời thiết kế biểu mẫu nhập liệu gọn nhẹ với các tùy chọn dựng sẵn. Tại cơ sở sơ chế, nhân viên chỉ cần tải ảnh mẫu lên hệ thống để nhận gợi ý phân loại kèm vùng lỗi trực quan trong vài giây. Ở đầu ra, người tiêu dùng chỉ cần dùng camera điện thoại sẵn có để quét mã QR mà không cần cài ứng dụng riêng. Dù vậy, để hệ thống duy trì ổn định, các bên cần thấy rõ lợi ích kinh tế (như giữ vững đầu ra tại hệ thống siêu thị hoặc nâng cao uy tín thương hiệu) và thống nhất trước quy trình chuẩn hóa nội bộ như khuyến nghị của Behnke và Janssen.

## Thảo luận

Nhằm giữ góc nhìn khách quan và tránh kỳ vọng quá mức vào công nghệ, phần thảo luận tập trung phân tích ba giới hạn cốt lõi của mô hình tích hợp Blockchain và AI trong bài toán rau củ.

### Giới hạn của Blockchain và AI trong bài toán rau củ

Cần nhìn nhận rõ rằng cả Blockchain lẫn AI đều có phạm vi tác dụng nhất định và không thể thay thế hoàn toàn quy trình kiểm soát thực tế. Đối với Blockchain, công nghệ sổ cái phân tán chỉ bảo vệ dữ liệu **sau thời điểm được ghi lên mạng**, chứ không thể tự ngăn chặn hành vi đánh tráo vật lý ngoài đời thực như trộn rau không rõ nguồn gốc vào lô rau VietGAP hoặc sao chép tem mã QR của một lô đạt chuẩn để dán sang lô khác. Để thu hẹp khoảng trống giữa sản phẩm vật lý và dữ liệu số, cần kết hợp đối chiếu chặt khối lượng thu hoạch với số lượng gói đóng trong hợp đồng thông minh và cân nhắc tem chống bóc khi điều kiện chi phí cho phép.

Đối với AI thị giác máy tính, mô hình phân loại ảnh chỉ đánh giá được **chất lượng ngoại quan bề mặt** của rau củ như độ tươi xanh, héo úa, dập nát hay dấu vết sâu bệnh nhìn thấy bằng mắt. Công nghệ xử lý ảnh hoàn toàn **không thể phát hiện dư lượng thuốc bảo vệ thực vật, kim loại nặng hay vi sinh vật gây hại bên trong sản phẩm**. Một bó rau nhìn rất tươi đẹp và được AI xếp Loại 1 vẫn có thể không an toàn nếu chưa hết thời gian cách ly thuốc bảo vệ thực vật. Vì vậy, thiết kế hệ thống bắt buộc tách bạch hai khái niệm là "hạng chất lượng ngoại quan do AI hỗ trợ đánh giá" và "mức độ an toàn thực phẩm", đồng thời gắn chặt kết quả phân loại với giấy chứng nhận và hoạt động lấy mẫu xét nghiệm của cơ quan kiểm định.

### Bài toán tính trung thực dữ liệu đầu vào và rủi ro gian lận chọn mẫu ảnh

Một hạn chế thực tế quan trọng cần chỉ thẳng là rủi ro sai lệch ngay từ khâu đưa dữ liệu vào hệ thống. Tương tự bài toán đầu vào của Blockchain khi người trồng khai sai ngày phun thuốc hay điều kiện bảo quản, ở khâu phân loại chất lượng bằng AI vẫn tồn tại lỗ hổng gian lận chọn mẫu ảnh: nếu nhân viên sơ chế cố tình chọn một bó rau đẹp nhất trong cả lô hàng để chụp, hoặc tải một bức ảnh rau tươi lấy sẵn trên mạng thay cho lô rau đã bị héo dập, mô hình AI vẫn sẽ gán nhãn Loại 1 cho toàn bộ lô hàng đó.

Dù không thể loại bỏ tuyệt đối hành vi cố ý gian dối bằng phần mềm đơn thuần, hệ thống đề xuất vẫn mang lại giá trị kiểm soát thực tế rõ rệt nhờ ba lớp bảo vệ bổ trợ nhau:

1. **Gắn chặt dữ liệu và hình ảnh với danh tính tổ chức ký:** Mọi bản ghi, ảnh mẫu phân loại và bản đồ nhiệt Grad-CAM đều gắn với tài khoản định danh của tổ chức thực hiện và khóa toàn vẹn trên Blockchain. Khi phát hiện hàng thực tế không khớp ảnh mẫu hoặc dùng ảnh giả mạo, dữ liệu quá khứ trở thành bằng chứng bất biến khiến đơn vị vi phạm không thể tự xóa hay sửa hồ sơ để chối bỏ trách nhiệm.
2. **Kiểm soát chéo giữa các bên có lợi ích khác nhau và hậu kiểm đột xuất:** Khi nhận hàng tại khâu phân phối hoặc điểm bán lẻ, bên tiếp nhận có động lực đối chiếu trực tiếp hàng thực tế với hồ sơ ảnh và hạng chất lượng trước khi xác nhận bàn giao, bởi họ là bên chịu trực tiếp rủi ro khiếu nại từ khách hàng. Song song đó, cơ quan kiểm định giữ quyền lấy mẫu hậu kiểm độc lập và phát lệnh thu hồi toàn chuỗi khi phát hiện sai phạm.
3. **Chuẩn hóa hoạt động cho các cơ sở sản xuất chân chính:** Với các hợp tác xã và cơ sở nông sản sạch thực sự muốn minh bạch nguồn gốc để mở rộng đầu ra, hệ thống giúp chuẩn hóa tiêu chí phân loại giữa các nhân viên sơ chế, giảm sai lệch cảm tính và cung cấp bằng chứng trực quan tăng niềm tin với người mua.

### Hạn chế của phạm vi đánh giá

Cuối cùng, kết quả đánh giá trong khuôn khổ báo cáo này vẫn chịu giới hạn nhất định về quy mô và điều kiện thực nghiệm. Ứng dụng web tham khảo chỉ được thiết kế và kiểm thử trong môi trường thử nghiệm cục bộ quy mô nhỏ nhằm kiểm chứng tính đúng đắn của kiến trúc và luồng nghiệp vụ, chưa triển khai chạy thử thực địa tại hợp tác xã hay hệ thống cửa hàng bán lẻ ngoài thực tế. Bên cạnh đó, tập dữ liệu hình ảnh dùng cho mô hình AI mới tập trung vào một số loại rau củ phổ biến trong điều kiện chụp tương đối chuẩn, chưa bao phủ đầy đủ các giống rau địa phương cũng như môi trường ánh sáng phức tạp tại kho sơ chế. Do chưa tiến hành thí điểm thực địa, đề tài cũng chưa có dữ liệu định lượng về chi phí vận hành thực tế trên mỗi kilôgam rau hay khảo sát mức độ chấp nhận trực tiếp từ nông dân và người tiêu dùng.
