# Đánh giá và thảo luận

Sau khi hoàn thiện thiết kế ở Chương 3, mô hình đề xuất cần được xem xét lại trong một bối cảnh vận hành cụ thể và đặt lên bàn cân với phương thức truy xuất truyền thống. Trong phạm vi thiết kế khái niệm, các phân tích về tính khả thi, ưu điểm và giới hạn được thực hiện theo hướng định tính dựa trên kịch bản minh họa và tài liệu đã công bố.

## Kịch bản minh họa

Để hình dung trực quan cách hệ thống vận hành qua từng khâu, tôi xây dựng kịch bản theo dõi một lô rau cải ngọt từ lúc gieo trồng đến tay người mua kèm tình huống xử lý thu hồi sự cố.

### Bối cảnh lô rau minh họa

Kịch bản xét một lô **rau cải ngọt** sản xuất theo quy trình VietGAP tại một hợp tác xã (HTX) rau an toàn quy mô nhỏ, được cấp mã định danh `RC-HTX01-20261115-01` với tổng khối lượng thu hoạch 200 kg. Lô hàng đi qua năm mắt xích cơ bản: hộ nông dân thuộc HTX gieo trồng và thu hoạch; cơ sở sơ chế rửa sạch, phân loại và đóng thành 400 gói (mỗi gói 0,5 kg) dán tem mã QR gắn với mã lô; đơn vị vận chuyển chở bằng xe lạnh ở mức 6 °C trong 3 giờ; hai cửa hàng thực phẩm sạch tiếp nhận trưng bày; và người tiêu dùng cuối cùng quét mã QR để kiểm tra nguồn gốc. Toàn bộ hành trình năm chặng của lô rau cùng luồng xử lý thu hồi khi có sự cố được khái quát ở hình @fig:luong-kich-ban-lo-rau.

![Sơ đồ luồng kịch bản minh họa lô rau cải ngọt VietGAP](../../assets/minh-hoa/chuong-4/luong-kich-ban-lo-rau.png){#fig:luong-kich-ban-lo-rau width=15}

### Diễn biến ghi nhận dữ liệu và xử lý sự cố thu hồi

Trong suốt hành trình trên, hệ thống thực hiện sáu bước ghi nhận dữ liệu nối tiếp nhau theo đúng cơ chế phân tách on-chain/off-chain và xác nhận hai bên đã thiết kế ở Chương 3. Chi tiết thông tin ghi nhận tại từng chặng được tổng hợp ở bảng @tbl:kich-ban-lo-rau.

Table: Minh họa chuỗi bản ghi sự kiện của lô rau cải ngọt {#tbl:kich-ban-lo-rau}
| Bước | Tác nhân thực hiện | Dữ liệu lưu ngoài chuỗi (Off-chain / IPFS) | Dữ liệu ghi trên sổ cái (On-chain) | Trạng thái lô |
|---|---|---|---|---|
| 1 | HTX Nông nghiệp (HTX_MSP) | Nhật ký gieo trồng, danh sách phân bón, ảnh vườn rau | Gọi TaoLoRau, ghi mã lô, giống rau, ngày gieo, mã băm nhật ký và mã CID ảnh | DangCanhTac |
| 2 | Cơ quan kiểm định (KiemDinh_MSP) | Bản quét PDF giấy chứng nhận VietGAP của vùng trồng | Gọi GanChungNhan, ghi loại chứng nhận, kết quả đạt và mã CID tệp PDF | DangCanhTac |
| 3 | HTX và Cơ sở sơ chế | Ảnh thu hoạch 200 kg, biên bản giao nhận nguyên liệu | HTX gọi CapNhatSuKien(ThuHoach), Sơ chế gọi XacNhanBanGiao xác nhận hai bên | DaThuHoach |
| 4 | Cơ sở sơ chế (SoChe_MSP) | Ảnh quy trình rửa, đóng 400 gói (0,5 kg), danh sách tem QR | Ghi sự kiện DongGoi, liên kết 400 gói thành phẩm với mã lô gốc và mã băm chi tiết | DaDongGoi |
| 5 | Vận tải và Cửa hàng bán lẻ | Nhật ký nhiệt độ xe lạnh (6 °C, 3 giờ), hóa đơn nội bộ (kênh riêng) | Vận tải ghi VanChuyen, Cửa hàng gọi XacNhanBanGiao hoàn tất nhập kho | DangBan |
| 6 | Người tiêu dùng | Tải ảnh vườn và phiếu VietGAP từ IPFS để đối chiếu mã băm | Gọi hàm chỉ đọc TruyXuatLichSu qua trang tra cứu mã QR (không tạo khối mới) | DangBan |

Bảng @tbl:kich-ban-lo-rau cho thấy tại mọi điểm chuyển giao (Bước 3 và Bước 5), dữ liệu chỉ được cố định trên sổ cái khi có xác nhận của cả bên giao và bên nhận. Đồng thời, thông tin giá mua bán giữa HTX và cửa hàng ở Bước 5 được giữ trong kênh riêng nên đơn vị vận chuyển hay người mua đều không nhìn thấy.

Giả sử sau 12 giờ bày bán, cơ quan kiểm định lấy mẫu đột xuất một gói rau tại cửa hàng thứ nhất và phát hiện dư lượng thuốc bảo vệ thực vật vượt ngưỡng cho phép. Thay vì phải lần dò sổ giấy qua từng trung gian, cán bộ kiểm tra chỉ cần quét mã QR trên gói rau để truy ngược trực tiếp mã lô `RC-HTX01-20261115-01` trên kênh chung, xác định chính xác HTX cung cấp cùng số lượng gói đã giao tới cửa hàng thứ nhất và cửa hàng thứ hai. Sau đó, tài khoản `KiemDinh_MSP` gọi hàm `KichHoatThuHoi` kèm mã băm biên bản kiểm nghiệm. Trạng thái lô hàng chuyển sang `ThuHoi`, hệ thống gửi cảnh báo tự động tới hai cửa hàng để ngừng bán đúng 400 gói thuộc lô này (tránh thu hồi nhầm các lô rau sạch khác trên cùng kệ) và hiển thị cảnh báo đỏ khi người tiêu dùng quét lại tem QR.

## So sánh với hệ thống truy xuất truyền thống

Để đánh giá rõ giá trị gia tăng cũng như sự đánh đổi của giải pháp đề xuất, bảng @tbl:so-sanh-truyen-thong đối chiếu mô hình Blockchain kết hợp IPFS với hai cách làm phổ biến hiện nay là ghi chép sổ giấy/bảng tính và hệ thống cơ sở dữ liệu (CSDL) tập trung theo sáu tiêu chí định tính.

Table: So sánh mô hình đề xuất với hệ thống truy xuất nguồn gốc truyền thống {#tbl:so-sanh-truyen-thong}
| Tiêu chí so sánh | Sổ giấy / Bảng tính Excel | Hệ thống CSDL tập trung | Mô hình đề xuất (Fabric + IPFS + QR) |
|---|---|---|---|
| Tính minh bạch xuyên chuỗi | Rất thấp, dữ liệu rời rạc từng khâu | Trung bình, phụ thuộc một đơn vị công bố | Cao, nhiều tổ chức cùng lưu bản sao đồng bộ |
| Khả năng chống sửa đổi sau ghi | Rất thấp, dễ thay đổi hoặc thất lạc | Thấp, quản trị viên có thể tự sửa bản ghi | Cao, bản ghi và mã băm cố định theo chuỗi khối |
| Tốc độ truy tìm khi có sự cố | Rất chậm (vài ngày đến cả tuần) | Nhanh nếu dữ liệu nhập đủ, nhưng dễ đứt đoạn giữa các bên | Rất nhanh nhờ tra cứu trực tiếp theo mã lô trên sổ cái chung |
| Bảo mật dữ liệu kinh doanh | Cao (lưu nội bộ từng bên) | Cao nhưng dễ bị lộ nếu máy chủ trung tâm mất an toàn | Cao nhờ tách kênh riêng (kenh-thuong-mai) |
| Chi phí đầu tư ban đầu | Rất thấp | Trung bình (thuê máy chủ và phần mềm) | Cao hơn CSDL tập trung do cần hạ tầng nhiều nút mạng |
| Độ phức tạp vận hành | Thấp | Trung bình | Cao hơn, đòi hỏi cơ chế phối hợp giữa các tổ chức |

Từ bảng @tbl:so-sanh-truyen-thong có thể thấy mô hình đề xuất vượt trội rõ rệt về độ tin cậy đa bên, khả năng chống sửa dữ liệu quá khứ và tốc độ khoanh vùng thu hồi — tương đồng với kết quả thực tế trong thí điểm của Walmart và IBM khi thời gian truy tìm nguồn gốc nông sản rút ngắn từ khoảng 7 ngày xuống chỉ còn vài giây. Tuy nhiên, ưu điểm này phải đánh đổi bằng chi phí hạ tầng ban đầu và yêu cầu phối hợp kỹ thuật cao hơn so với hệ thống tập trung thông thường. Do đó, việc triển khai chỉ thực sự hiệu quả khi giải quyết được bài toán chia sẻ chi phí và tổ chức vận hành.

## Đánh giá tính khả thi

Để kiểm tra xem mô hình thiết kế có thể áp dụng được trong thực tế chuỗi cung ứng rau củ quy mô nhỏ hay không, tôi đánh giá tính khả thi theo ba nhóm yếu tố: kỹ thuật và chi phí, pháp lý và tiêu chuẩn, cùng tổ chức và mức độ chấp nhận của người dùng.

### Khả thi về kỹ thuật và chi phí

Về mặt kỹ thuật, toàn bộ các thành phần trong mô hình đề xuất (Hyperledger Fabric, IPFS, CSDL quan hệ và mã QR) đều là công nghệ mã nguồn mở đã ổn định và không tốn phí bản quyền phần mềm. Nhờ tách ảnh và tài liệu PDF ra ngoài chuỗi, dung lượng mỗi giao dịch trên sổ cái rất nhỏ, giúp các nút Peer và Orderer chạy được trên các máy chủ đám mây cấu hình phổ thông.

Tuy nhiên, rào cản lớn nhất về kinh tế nằm ở đặc thù biên lợi nhuận thấp của mặt hàng rau củ tươi. Nếu mỗi hộ nông dân hoặc HTX nhỏ phải tự chi trả toàn bộ chi phí xây dựng phần mềm, thuê máy chủ chạy bốn nút mạng và in tem QR riêng lẻ thì chi phí trên mỗi kilôgam rau sẽ tăng cao, khó cạnh tranh với rau thông thường. Vì vậy, mô hình chỉ khả thi về tài chính khi áp dụng hai nguyên tắc: thứ nhất, đồng vận hành hạ tầng ở cấp liên minh (chia sẻ chi phí máy chủ giữa HTX, hệ thống cửa hàng thực phẩm sạch và cơ quan hỗ trợ nông nghiệp địa phương); thứ hai, ưu tiên áp dụng trước cho phân khúc rau sạch, rau VietGAP hoặc hữu cơ có giá trị gia tăng tốt hơn thay vì dàn trải cho rau chợ truyền thống.

### Khả thi về pháp lý và tiêu chuẩn

Xét về khung pháp lý trong nước, mô hình đề xuất có mức độ tương thích cao với định hướng quản lý hiện hành. Việc lưu vết bắt buộc bên giao – bên nhận ở mỗi sự kiện bàn giao đáp ứng trực tiếp nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN và nghĩa vụ truy xuất khi có sự cố theo Điều 54 Luật An toàn thực phẩm số 55/2010/QH12. Bên cạnh đó, chủ trương khuyến khích ứng dụng mã QR, Blockchain và chuẩn GS1 trong Đề án 100 (Quyết định số 100/QĐ-TTg) tạo hành lang chính sách thuận lợi để các địa phương thí điểm mô hình liên minh truy xuất.

Điểm cần lưu ý khi chuyển sang triển khai thực tế là tầng cổng API ở Lớp 4 phải tuân thủ chặt cấu trúc mã truy vết theo TCVN 13274:2020, định dạng nhãn mã QR theo TCVN 13275:2020 và chuẩn kết nối dữ liệu với Cổng thông tin truy xuất nguồn gốc sản phẩm, hàng hóa quốc gia. Ngoài ra, giá trị pháp lý của các bản ghi xác nhận trên Blockchain khi phát sinh tranh chấp thương mại vẫn cần được quy định rõ bằng thỏa thuận hợp đồng giữa các thành viên trong liên minh.

### Khả thi về tổ chức và mức độ chấp nhận của người dùng

Yếu tố con người và quy trình tổ chức thường quyết định thành công thực tế hơn cả bản thân công nghệ. Trong chuỗi rau củ quy mô nhỏ, nhiều hộ nông dân quen ghi chép tay hoặc không ghi nhật ký canh tác đầy đủ và còn hạn chế kỹ năng sử dụng ứng dụng phần mềm. Nếu quy trình nhập liệu rườm rà, người trồng sẽ có tâm lý đối phó hoặc bỏ qua các bước cập nhật.

Để khắc phục, mô hình đề xuất giao vai trò đầu mối quản lý tài khoản cho cán bộ kỹ thuật của HTX, đồng thời thiết kế biểu mẫu nhập liệu di động tối giản (chọn sẵn giống rau, loại phân bón và chụp ảnh thay vì gõ chữ dài). Ở đầu ra, người tiêu dùng chỉ cần quét mã QR bằng camera điện thoại sẵn có mà không phải cài ứng dụng riêng, giúp giảm rào cản tiếp cận. Dù vậy, để hệ thống duy trì lâu dài, các bên tham gia cần nhìn thấy lợi ích kinh tế rõ ràng (như ổn định đầu ra tại siêu thị hoặc giá bán cao hơn cho rau có chứng nhận minh bạch) và phải thống nhất trước quy trình chuẩn hóa nội bộ như khuyến nghị của Behnke và Janssen.

## Thảo luận

Từ các phân tích trên, phần thảo luận tập trung làm rõ ba vấn đề mở quan trọng nhằm giữ góc nhìn khách quan cho bài nghiên cứu.

### Giới hạn thực tế của Blockchain trong bài toán rau củ

Cần nhấn mạnh rằng Blockchain không phải giải pháp chống gian lận toàn diện cho chuỗi cung ứng rau củ. Công nghệ sổ cái phân tán chỉ bảo vệ dữ liệu **sau thời điểm được ghi lên mạng**, chứ không thể ngăn chặn hành vi đánh tráo vật lý ngoài đời thực — ví dụ cơ sở trung gian trộn thêm rau không rõ nguồn gốc vào lô rau VietGAP hoặc in sao chép tem QR của một lô đạt chuẩn để dán sang lô khác. Để thu hẹp lỗ hổng liên kết giữa sản phẩm vật lý và dữ liệu số, giải pháp Blockchain cần đi kèm biện pháp quản lý khối lượng (chaincode đối chiếu tổng khối lượng đóng gói không được vượt quá khối lượng thu hoạch đã xác nhận), sử dụng tem chống bóc hoặc mã QR định danh theo từng gói khi điều kiện chi phí cho phép.

### Vấn đề độ tin cậy dữ liệu đầu vào và niềm tin vào người nhập liệu

Như đã phân tích qua bài toán Oracle, nếu hộ nông dân hoặc đơn vị sơ chế cố tình khai sai ngày phun thuốc bảo vệ thực vật hay nhiệt độ bảo quản từ khâu nhập liệu, Blockchain vẫn sẽ lưu cố định thông tin sai lệch đó. Trong mô hình đề xuất, cơ chế xác nhận hai bên (dual sign-off) giúp kiểm soát tốt các thông số có thể quan sát trực tiếp lúc bàn giao (khối lượng, thời gian, độ tươi bên ngoài), nhưng vẫn khó phát hiện các sai phạm ẩn từ giai đoạn canh tác trước đó (như tồn dư hóa chất). Vì thế, công nghệ không thể thay thế hoàn toàn con người và thể chế; việc kết hợp hệ thống Blockchain với giám sát nội bộ của HTX và cơ chế lấy mẫu kiểm tra đột xuất, độc lập của cơ quan kiểm định là yếu tố bắt buộc để bảo đảm niềm tin thực chất cho dữ liệu đầu vào.

### Hạn chế của phạm vi đánh giá

Các kết quả phân tích trên được rút ra từ đánh giá định tính trên mô hình thiết kế và kịch bản minh họa trong điều kiện vận hành lý tưởng, chưa được kiểm chứng thông qua triển khai thực tế tại HTX hay khảo sát trực tiếp với hộ nông dân và người tiêu dùng. Do chưa triển khai hệ thống thực tế, bài nghiên cứu chưa có số liệu đo đạc thực nghiệm về tốc độ xử lý giao dịch (TPS), độ trễ đồng bộ khối trên mạng thực, cũng như chưa tính toán được chi phí đầu tư cụ thể bằng tiền cho một chuỗi cung ứng rau củ ngoài thực tế.
