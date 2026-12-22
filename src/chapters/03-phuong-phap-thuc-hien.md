# Phương pháp thực hiện

Từ nền tảng lý thuyết và các vấn đề còn tồn tại đã phân tích ở Chương 2, tiến hành phân tích yêu cầu và thiết kế mô hình truy xuất nguồn gốc rau củ cho chuỗi cung ứng quy mô vừa và nhỏ. Các nội dung thiết kế đi từ tác nhân sử dụng, kiến trúc năm lớp, mô hình dữ liệu on-chain và off-chain, các luồng nghiệp vụ cho đến lựa chọn công nghệ và cách tổ chức mạng liên minh.

## Phân tích yêu cầu hệ thống

Để mọi thành phần kỹ thuật đều gắn với nhu cầu vận hành thực tế, quá trình thiết kế bắt đầu từ việc xác định các nhóm tác nhân cùng những yêu cầu chức năng và phi chức năng cốt lõi.

### Các tác nhân trong chuỗi cung ứng

Một chuỗi cung ứng rau củ quy mô vừa và nhỏ thường gồm sáu nhóm tác nhân với vai trò và quyền thao tác dữ liệu khác nhau:

- **Hộ nông dân hoặc hợp tác xã (HTX):** Tạo hồ sơ lô rau mới, ghi nhật ký gieo trồng, vật tư sử dụng, thời gian cách ly thuốc bảo vệ thực vật, ngày thu hoạch và xác nhận khi bàn giao cho khâu sơ chế.
- **Cơ sở sơ chế và đóng gói:** Tiếp nhận lô rau nguyên liệu, xác nhận bàn giao với bên trồng, ghi nhận công đoạn rửa, phân loại, chia thành các gói hoặc thùng nhỏ hơn và tạo mã QR gắn lên bao bì.
- **Đơn vị vận chuyển:** Xác nhận nhận hàng từ cơ sở sơ chế, cập nhật tuyến đường, thời gian di chuyển, nhiệt độ bảo quản và bàn giao lại cho cửa hàng phân phối.
- **Cửa hàng phân phối và bán lẻ:** Xác nhận nhập kho lô rau, quản lý trạng thái bày bán và hỗ trợ khoanh vùng, ngừng bán khi nhận thông báo thu hồi.
- **Cơ quan kiểm định và quản lý:** Phối hợp quản lý tài khoản xác thực và phân quyền cho các tổ chức tham gia, cấp hoặc xác thực chứng nhận chất lượng (như VietGAP), cập nhật kết quả kiểm nghiệm mẫu, truy tìm nguồn gốc ngược và phát lệnh thu hồi khi phát hiện sản phẩm không đạt chuẩn.
- **Người tiêu dùng:** Dùng điện thoại thông minh quét mã QR trên bao bì để xem lịch sử lô rau và trạng thái an toàn hiện tại mà không cần đăng nhập tài khoản.

- Biểu đồ Usecase tổng quát

![Biểu đồ usecase tổng quát của hệ thống](../../assets/minh-hoa/chuong-3/usecase.png){#fig:usecase width=15}

### Yêu cầu chức năng

1. **Quản lý tài khoản tổ chức và phân quyền:** Cấp tài khoản xác thực và gán vai trò cho từng đơn vị tham gia, bảo đảm mỗi bên chỉ được ghi dữ liệu thuộc đúng công đoạn mình phụ trách.
2. **Tạo lô rau và ghi nhật ký canh tác:** Cho phép HTX hoặc đại diện hộ nông dân khởi tạo mã lô rau, chọn giống cây, ghi vật tư đầu vào, ảnh chụp vườn trồng và thời điểm thu hoạch theo mẫu đơn giản.
3. **Ghi nhận sơ chế, chia lô và tạo mã QR:** Lưu liên kết từ lô nguyên liệu sang các lô đóng gói nhỏ hơn, đồng thời tạo mã QR gắn với từng mã lô thành phẩm.
4. **Xác nhận bàn giao hai bên theo chặng:** Khi hàng chuyển từ bên giao sang bên nhận, hệ thống yêu cầu cả hai bên cùng xác nhận trên ứng dụng để ghi nhận chính thức trạng thái bàn giao và thông số bảo quản.
5. **Gắn chứng nhận và kích hoạt thu hồi:** Cho phép cơ quan kiểm định tải lên phiếu kết quả mẫu, cập nhật trạng thái đạt hoặc không đạt và phát lệnh thu hồi theo đúng mã lô nếu có sự cố.
6. **Tra cứu công khai và kiểm tra toàn vẹn:** Cho phép người tiêu dùng và cơ quan quản lý quét mã QR để xem hành trình lô rau kèm kết quả đối chiếu tính nguyên vẹn của hình ảnh và phiếu chứng nhận.

### Yêu cầu phi chức năng và tuân thủ quy định

Bên cạnh các chức năng trên, mô hình thiết kế cần thỏa mãn năm yêu cầu sau để phù hợp với chuỗi cung ứng quy mô nhỏ:

- **Chống sửa đổi dữ liệu sau khi ghi:** Lịch sử các sự kiện quan trọng và mã băm của tài liệu minh chứng không thể bị một đơn vị đơn lẻ tự ý chỉnh sửa sau khi đã xác nhận.
- **Bảo vệ dữ liệu kinh doanh nhạy cảm:** Các thông tin thương mại như giá mua vào, hợp đồng riêng giữa HTX và từng cửa hàng không bị công khai rộng rãi cho đối thủ hoặc người mua.
- **Chi phí thấp và dễ dùng cho hộ nông dân:** Giao diện nhập liệu gọn nhẹ, dùng được trên điện thoại thông minh phổ thông và không tốn phí giao dịch tiền mã hóa biến động.
- **Phản hồi nhanh khi quét mã:** Tốc độ tải thông tin khi người tiêu dùng quét mã QR cần nhanh, ổn định và không bị chậm vì dung lượng ảnh đính kèm.
- **Tuân thủ chuẩn và quy định hiện hành:** Mã lô hàng, mã địa điểm và tem mã QR cần tương thích với chuẩn định danh của GS1 cùng Thông tư số 02/2024/TT-BKHCN về nguyên tắc "một bước trước – một bước sau" và khả năng kết nối Cổng thông tin truy xuất nguồn gốc quốc gia.

## Kiến trúc tổng quát đề xuất

Từ bộ yêu cầu đã phân tích, tôi kế thừa mô hình kiến trúc nhiều lớp trong nghiên cứu của Feng và các cộng sự, đồng thời đơn giản hóa phần thu thập và lưu trữ cho phù hợp với chuỗi rau củ quy mô vừa và nhỏ.

### Tổng quan mô hình kiến trúc năm lớp

Kiến trúc đề xuất chia hệ thống thành năm lớp xếp chồng theo chiều dọc gồm: lớp thu thập dữ liệu, lớp lưu trữ ngoài chuỗi, lớp sổ cái Blockchain, lớp ứng dụng và cổng dịch vụ, và lớp truy xuất người dùng.

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=15}

Cách chia lớp này giúp hệ thống dễ triển khai ban đầu bằng điện thoại và mã QR, đồng thời vẫn mở sẵn cổng kết nối để bổ sung cảm biến IoT về sau mà không phải sửa lại phần sổ cái lõi.

### Chức năng từng lớp và ánh xạ yêu cầu

Mỗi lớp trong hình @fig:kien-truc-5-lop đảm nhận một nhóm nhiệm vụ riêng, tương ứng với các yêu cầu ở mục 3.1 (Yêu cầu hệ thống):

- **Lớp 1 – Thu thập dữ liệu tại chuỗi cung ứng:** Đáp ứng yêu cầu dễ dùng và tiết kiệm chi phí. Cách làm chính là nhập liệu theo mẫu có sẵn trên điện thoại và quét mã QR thùng hàng khi bàn giao; đồng thời có sẵn cổng nhận dữ liệu từ cảm biến nhiệt độ, độ ẩm (IoT) để các đơn vị vận tải lạnh gắn thêm khi cần.
- **Lớp 2 – Lưu trữ ngoài chuỗi (Off-chain):** Đáp ứng yêu cầu tốc độ và tiết kiệm dung lượng sổ cái. Lớp này gồm kho tệp phân tán IPFS để lưu ảnh chụp vườn rau, phiếu kiểm định PDF và một CSDL quan hệ phục vụ tìm kiếm nhanh. Mọi tệp đều được tính mã băm SHA-256 hoặc mã CID để đối chiếu nguyên vẹn với sổ cái.
- **Lớp 3 – Sổ cái Blockchain (Consortium trên Hyperledger Fabric):** Đáp ứng yêu cầu chống sửa đổi, phân quyền và bảo mật thương mại. Dịch vụ quản lý định danh (MSP) cấp tài khoản xác thực cho từng tổ chức; hợp đồng thông minh (chaincode) kiểm tra quyền ghi và trình tự sự kiện; các kênh riêng (Channels) giúp tách biệt dữ liệu giao dịch giữa từng nhóm đối tác.
- **Lớp 4 – Ứng dụng và cổng dịch vụ (API):** Gồm ứng dụng di động gọn nhẹ cho người làm tại vườn và kho sơ chế, trang web quản trị cho HTX, điểm bán lẻ, cơ quan kiểm định, cùng cổng API chuẩn hóa dữ liệu theo GS1 EPCIS và định dạng kết nối của Thông tư số 02/2024/TT-BKHCN.
- **Lớp 5 – Truy xuất và giao tiếp người dùng:** Gồm tem mã QR in trên bao bì rau theo TCVN 13275:2020, trang web tra cứu công khai mở trực tiếp trên trình duyệt mà không cần cài ứng dụng, và cảnh báo nổi bật khi lô hàng bị thu hồi.

## Mô hình dữ liệu và luồng nghiệp vụ

Sau khi xác định cấu trúc năm lớp, bước tiếp theo là cụ thể hóa cách tổ chức dữ liệu thông qua mô hình thực thể liên kết, nguyên tắc tách dữ liệu on-chain/off-chain, các hàm hợp đồng thông minh và các luồng nghiệp vụ chính.

### Mô hình thực thể và phân tách dữ liệu on-chain và off-chain

Dựa theo cách ghi nhận theo từng sự kiện của chuẩn GS1 EPCIS và nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN, tôi thiết kế mô hình thực thể liên kết theo chuẩn Chen gồm năm thực thể chính: `TỔ CHỨC`, `LÔ RAU`, `SỰ KIỆN CHUỖI`, `CHỨNG NHẬN KIỂM ĐỊNH` và `NHẬT KÝ CHI TIẾT` (lưu off-chain).

![Sơ đồ mô hình dữ liệu thực thể liên kết của hệ thống](../../assets/minh-hoa/chuong-3/mo-hinh-du-lieu.png){#fig:mo-hinh-du-lieu width=15}

Quan sát hình @fig:mo-hinh-du-lieu cho thấy một tổ chức sản xuất (`TỔ CHỨC`) tạo lập nhiều lô rau (`1 - N`); mỗi lô rau (`LÔ RAU`) trải qua nhiều sự kiện bàn giao, sơ chế (`1 - N`) và có thể gắn nhiều chứng nhận kiểm định (`1 - N`). Mối quan hệ nhiều – nhiều (`N - M`) giữa `TỔ CHỨC` và `SỰ KIỆN CHUỖI` phản ánh việc tại mỗi sự kiện bàn giao có ít nhất hai tổ chức cùng ký xác nhận (bên giao và bên nhận). Các thông tin chi tiết dung lượng lớn như vật tư canh tác, nhiệt độ xe tải và hình ảnh được tách sang thực thể `NHẬT KÝ CHI TIẾT` ngoài chuỗi và gắn với sổ cái qua mã băm `hash_SHA256`. Vì đây là sơ đồ mức khái niệm theo chuẩn Chen, các liên kết giữa thực thể được thể hiện bằng hình thoi và bản số; các khóa ngoại sẽ được ánh xạ tương ứng khi chuyển sang thiết kế bảng lưu trữ chi tiết.

Để giữ sổ cái gọn nhẹ mà vẫn kiểm tra được tính nguyên vẹn của hồ sơ, bảng @tbl:phan-tach-du-lieu nêu rõ phần dữ liệu nào lưu on-chain và phần nào lưu off-chain.

Table: Phân tách dữ liệu lưu trữ on-chain và off-chain {#tbl:phan-tach-du-lieu}
| Nhóm dữ liệu | Vị trí lưu trữ | Dữ liệu cụ thể | Lý do lựa chọn |
|---|---|---|---|
| Định danh lô và trạng thái | On-chain (Blockchain) | Mã lô (GTIN + số lô), mã HTX tạo, giống rau, ngày thu hoạch, trạng thái (DangBan/ThuHoi) | Dữ liệu gọn, cần chống sửa đổi và tra cứu nhanh khi thu hồi |
| Sự kiện bàn giao và chữ ký | On-chain (Blockchain) | Mã sự kiện, loại sự kiện, thời gian, mã bên giao/bên nhận, chữ ký xác nhận hai bên | Lưu rõ trách nhiệm "một bước trước – một bước sau" |
| Mã kiểm chứng tài liệu gốc | On-chain (Blockchain) | Mã CID IPFS, giá trị băm SHA-256 của nhật ký và phiếu kiểm định | Dùng để kiểm tra xem tệp off-chain có bị thay đổi hay không |
| Hình ảnh và chứng từ PDF | Off-chain (IPFS) | Ảnh chụp vườn trồng, ảnh đóng gói, bản quét chứng nhận VietGAP và phiếu xét nghiệm | Dung lượng lớn, tránh làm nặng và chậm mạng Blockchain |
| Nhật ký chi tiết và vận tải | Off-chain (CSDL / IPFS) | Danh sách phân bón, thời gian cách ly, nhật ký nhiệt độ xe lạnh theo từng mốc giờ | Bản ghi dài và cập nhật nhiều lần; chỉ cần ghi mã băm tổng hợp lên chuỗi |
| Dữ liệu thương mại nhạy cảm | Off-chain / Kênh riêng | Giá bán buôn, hợp đồng cung ứng, thông tin liên hệ nội bộ giữa HTX và điểm bán | Bảo vệ bí mật kinh doanh của các đơn vị tham gia |

Nhờ cách chia ở bảng @tbl:phan-tach-du-lieu, mỗi giao dịch ghi trên sổ cái chỉ chứa vài trăm byte thông tin cốt lõi và mã băm, giúp hệ thống vận hành mượt trên cấu hình máy chủ vừa phải của các HTX quy mô nhỏ.

### Thiết kế hợp đồng thông minh ở mức khái niệm

Trên nền tảng Hyperledger Fabric, các quy tắc kiểm soát dùng chung được đặt trong một hợp đồng thông minh (chaincode). Ở mức khái niệm, tôi xác định sáu hàm nghiệp vụ cơ bản:

- `TaoLoRau(maLo, giongRau, ngayGieo, khoiLuong, hashNhatKy)`: Chỉ tài khoản có vai trò `HTX` (xác thực qua MSP) mới được gọi để tạo lô mới ở trạng thái `DangCanhTac`.
- `CapNhatSuKien(maSuKien, maLo, loaiSuKien, maBenNhan, hashChiTiet, ipfsCid)`: Ghi nhận sự kiện mới (thu hoạch, sơ chế, đóng gói, xuất kho); tự kiểm tra đúng trình tự (không cho đóng gói nếu chưa thu hoạch) và đặt trạng thái `ChoXacNhan`.
- `XacNhanBanGiao(maSuKien, trangThaiChapNhan)`: Chỉ tài khoản đúng với `maBenNhan` mới được gọi để xác nhận đã nhận lô rau; khi hoàn tất, quyền quản lý lô hàng chuyển sang bên nhận.
- `GanChungNhan(maLo, loaiChungNhan, ketQua, ipfsCidPdf)`: Dành riêng cho vai trò `CoQuanKiemDinh` để gắn mã CID của chứng nhận VietGAP hoặc kết quả kiểm tra mẫu vào lô rau.
- `KichHoatThuHoi(maLo, lyDo, hashBienBan)`: Dành cho `CoQuanKiemDinh` khi có sự cố; chuyển trạng thái lô sang `ThuHoi` và gửi tín hiệu cảnh báo tới các ứng dụng liên quan.
- `TruyXuatLichSu(maLo)`: Hàm chỉ đọc để ứng dụng lấy toàn bộ lịch sử sự kiện, chứng nhận và mã băm của một lô rau mà không tạo giao dịch ghi mới.

Đưa quy tắc phân quyền và trình tự trực tiếp vào hợp đồng thông minh giúp hạn chế sai sót nhập liệu mà không cần nhân sự duyệt thủ công tập trung.

### Luồng nghiệp vụ chính và cơ chế kiểm soát dữ liệu đầu vào

Như đã nêu ở Chương 2, khó khăn lớn nhất của hệ thống truy xuất dùng Blockchain là chất lượng dữ liệu đầu vào (bài toán Oracle). Để hạn chế việc một bên tự khai báo sai sự thật, tôi đưa cơ chế **xác nhận hai bên (dual sign-off)** vào luồng ghi nhận và bàn giao lô rau. Trình tự trao đổi thông điệp giữa các đối tượng theo chuẩn UML được minh họa ở hình @fig:luong-ghi-nhan.

![Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau](../../assets/minh-hoa/chuong-3/luong-ghi-nhan.png){#fig:luong-ghi-nhan width=15}

Theo hình @fig:luong-ghi-nhan, luồng ghi nhận và bàn giao diễn ra theo năm bước:

1. **Bước 1 – Nhập sự kiện:** Bên giao (HTX hoặc cơ sở sơ chế) mở ứng dụng di động, điền thông tin công đoạn, khối lượng và chụp ảnh lô rau.
2. **Bước 2 – Lưu tệp off-chain và tạo mã băm:** Ứng dụng gửi tệp ảnh và nhật ký chi tiết sang kho off-chain (IPFS và CSDL) để lưu trữ và nhận về mã `CID` cùng giá trị băm `SHA-256`.
3. **Bước 3 – Gửi đề nghị bàn giao lên Blockchain:** Ứng dụng dùng tài khoản xác thực của bên giao ký giao dịch gọi hàm `CapNhatSuKien`, ghi mã lô, thời gian, mã bên nhận và các mã băm lên sổ cái ở trạng thái `ChoXacNhan`.
4. **Bước 4 – Kiểm tra thực tế và xác nhận nhận hàng:** Khi đơn vị vận chuyển hoặc cửa hàng nhận hàng thực tế, bên nhận quét mã QR trên thùng hàng để kiểm tra khối lượng và tình trạng rau. Nếu đúng thực tế, bên nhận dùng tài khoản xác thực của mình gọi hàm `XacNhanBanGiao`.
5. **Bước 5 – Ghi khối hoàn tất:** Chaincode kiểm tra chữ ký hợp lệ của cả hai bên, lưu sự kiện vào khối mới và trả kết quả hoàn tất bàn giao về ứng dụng của bên nhận.

Nhờ cơ chế đối chiếu hai chiều ở Bước 4 và Bước 5, không đơn vị nào có thể tự tạo lịch sử bàn giao giả nếu thiếu chữ ký xác nhận của đối tác kế tiếp.

Bên cạnh luồng ghi nhận, hai luồng thao tác quan trọng khác là tra cứu nguồn gốc qua mã QR của người tiêu dùng và truy tìm ngược để kích hoạt thu hồi khi có sự cố an toàn thực phẩm, được trình bày ở hình @fig:luong-thu-hoi.

![Sơ đồ luồng tra cứu mã QR và truy vết thu hồi khi có sự cố](../../assets/minh-hoa/chuong-3/luong-thu-hoi.png){#fig:luong-thu-hoi width=15}

Theo phần A của hình @fig:luong-thu-hoi, luồng tra cứu mã QR gồm bốn bước:

1. **Bước 1:** Người tiêu dùng dùng điện thoại quét mã QR trên bao bì rau.
2. **Bước 2:** Trang tra cứu gọi API đọc hàm `TruyXuatLichSu(maLo)` từ sổ cái Blockchain để lấy lịch sử sự kiện, trạng thái lô hàng và các mã băm chuẩn.
3. **Bước 3:** Hệ thống tải ảnh vườn trồng và phiếu chứng nhận từ IPFS rồi tính lại giá trị băm để so khớp với mã băm trên sổ cái.
4. **Bước 4:** Màn hình hiển thị đầy đủ hành trình lô rau (nơi trồng, ngày thu hoạch, nơi sơ chế, điểm bán), dấu xác nhận tài liệu nguyên vẹn và trạng thái an toàn hiện tại.

Tương ứng, phần B của hình @fig:luong-thu-hoi mô tả luồng truy tìm ngược và thu hồi khi phát hiện sự cố:

1. **Bước 1:** Cửa hàng bán lẻ hoặc cơ quan kiểm định phát hiện mẫu rau không đạt an toàn (ví dụ dư lượng thuốc bảo vệ thực vật vượt mức cho phép).
2. **Bước 2:** Cán bộ kiểm tra quét mã lô để tra ngược lịch sử trên Blockchain, xác định đúng lô gốc tại HTX, cơ sở sơ chế liên quan và các cửa hàng đang bán cùng lô đó.
3. **Bước 3:** Cơ quan kiểm định gọi hàm `KichHoatThuHoi(maLo, lyDo, hashBienBan)` kèm mã băm biên bản kiểm nghiệm để ghi trạng thái `ThuHoi` lên sổ cái.
4. **Bước 4:** Hệ thống gửi cảnh báo tự động tới HTX và các cửa hàng giữ lô hàng; đồng thời khi người mua quét mã QR của các gói rau thuộc lô này, màn hình sẽ hiển thị cảnh báo thu hồi.

## Lý do lựa chọn công nghệ

Để lựa chọn phương án phù hợp nhất cho chuỗi rau củ quy mô vừa và nhỏ, tôi đối chiếu ba giải pháp lưu trữ phổ biến gồm CSDL tập trung truyền thống, Public Blockchain (Ethereum mạng chính) và Consortium Blockchain (Hyperledger Fabric) theo năm tiêu chí đánh giá.

Table: So sánh các phương án công nghệ cho hệ thống đề xuất {#tbl:lua-chon-cong-nghe}
| Tiêu chí so sánh | CSDL tập trung truyền thống | Public Blockchain (Ethereum) | Consortium Blockchain (Hyperledger Fabric) |
|---|---|---|---|
| Niềm tin và chống sửa đổi đa bên | Thấp (phụ thuộc một đơn vị quản trị) | Rất cao (mạng công khai toàn cầu) | Cao (nhiều tổ chức trong chuỗi cùng xác thực) |
| Chi phí giao dịch vận hành | Thấp và ổn định | Cao, biến động theo phí gas | Không có phí tiền mã hóa, phí máy chủ ổn định |
| Hiệu năng và độ trễ | Rất cao | Thấp, dễ nghẽn khi mạng quá tải | Cao, độ trễ thấp nhờ đồng thuận gọn nhẹ |
| Bảo mật dữ liệu kinh doanh | Cao (nội bộ), nhưng khó chia sẻ minh bạch | Rất thấp (dữ liệu giao dịch công khai) | Cao nhờ tài khoản định danh MSP và kênh riêng |
| Mức độ phù hợp chuỗi rau củ nhỏ | Không giải quyết được bài toán niềm tin | Khó khả thi do phí gas và lộ thông tin | Phù hợp nhất khi chia sẻ hạ tầng qua liên minh HTX |

Từ bảng so sánh trên, tôi lựa chọn **Consortium Blockchain trên nền tảng Hyperledger Fabric kết hợp kho tệp phân tán IPFS và tem mã QR** vì Hyperledger Fabric đáp ứng đồng thời tính bất biến đa bên, tốc độ phản hồi nhanh, không dùng tiền mã hóa và cho phép bảo vệ dữ liệu kinh doanh qua kênh riêng.

Về mô hình vận hành để không vượt quá khả năng tài chính của từng hộ nông dân riêng lẻ, hệ thống không yêu cầu mỗi hộ tự đầu tư máy chủ nút mạng. Thay vào đó, hạ tầng mạng Hyperledger Fabric được đồng vận hành ở cấp tổ chức bởi liên minh bốn đơn vị gồm hợp tác xã, đơn vị sơ chế – vận chuyển, cửa hàng bán lẻ và cơ quan kiểm định, như minh họa ở hình @fig:to-chuc-mang-blockchain.

![Sơ đồ tổ chức mạng Consortium Blockchain cho chuỗi cung ứng rau củ](../../assets/minh-hoa/chuong-3/to-chuc-mang-blockchain.png){#fig:to-chuc-mang-blockchain width=15}

Theo hình @fig:to-chuc-mang-blockchain, bộ phận quản lý định danh (CA/MSP) cấp tài khoản xác thực và gán vai trò cho bốn tổ chức tham gia. Cả bốn đơn vị cùng giữ bản sao sổ cái và hợp đồng thông minh trên kênh chung (`kenh-truy-xuat`) và gửi giao dịch qua cụm sắp xếp (`Orderer – Raft`) để đóng khối đồng bộ. Riêng thông tin nhạy cảm như giá bán buôn và hợp đồng cung ứng được tách sang kênh riêng (`kenh-thuong-mai`) chỉ kết nối giữa hợp tác xã và cửa hàng bán lẻ. Hộ nông dân chỉ cần dùng ứng dụng di động qua tài khoản do HTX cấp mà không phải quản trị máy chủ.
