# Phương pháp thực hiện

Từ nền tảng lý thuyết và các khoảng trống nghiên cứu đã phân tích ở Chương 2, tôi tiến hành phân tích yêu cầu và thiết kế hệ thống tham khảo ứng dụng Blockchain kết hợp AI cho truy xuất nguồn gốc và phân loại chất lượng rau củ quy mô vừa và nhỏ. Các nội dung thiết kế đi từ mô hình tác nhân ba tổ chức, kiến trúc tổng quát tích hợp dịch vụ AI, cấu trúc dữ liệu on-chain và off-chain, các quy tắc hợp đồng thông minh, luồng nghiệp vụ chính cho đến lý do lựa chọn ngăn xếp công nghệ.

## Phân tích yêu cầu hệ thống

Để các thành phần kỹ thuật bám sát điều kiện vận hành thực tế của chuỗi cung ứng nhỏ, tôi bắt đầu bằng việc xác định đúng các nhóm tác nhân tham gia cùng tập yêu cầu chức năng và phi chức năng cốt lõi.

### Mô hình tác nhân và tổ chức tham gia

Thay vì tách quá nhiều nút mạng độc lập gây tốn kém chi phí vận hành cho chuỗi rau củ nhỏ, tôi tinh gọn mô hình mạng Blockchain thành **ba tổ chức** cùng vận hành trên **một kênh dùng chung (`greentrace`)**, phối hợp phục vụ nhóm thứ tư là người tiêu dùng:

- **Hợp tác xã sản xuất (`CoopOrg`):** Khởi tạo hồ sơ lô rau mới, ghi nhật ký canh tác, tải ảnh chụp vườn trồng, ghi nhận thời điểm cùng khối lượng thu hoạch và chỉ định đích danh đơn vị nhận hàng khi thực hiện bàn giao.
- **Đơn vị sơ chế, đóng gói và phân phối (`SupplyOrg`):** Tiếp nhận lô rau và thực hiện xác nhận bàn giao hai bên (hệ thống kiểm tra khớp đúng danh tính đơn vị được chỉ định để tránh nhầm lẫn giữa nhiều tài khoản), tải ảnh mẫu để dịch vụ AI phân loại chất lượng ngoại quan theo ba mức (Loại 1, Loại 2, Loại bỏ) kèm bản đồ nhiệt giải thích vùng lỗi, xác nhận kết quả hoặc ghi đè kèm lý do bắt buộc, tiến hành đóng gói phát hành mã QR và cập nhật quá trình vận chuyển đến bày bán.
- **Cơ quan kiểm định và quản lý (`RegulatorOrg`):** Gắn chứng nhận an toàn thực phẩm (như VietGAP hoặc phiếu kiểm nghiệm mẫu) ở khâu canh tác hoặc sau sơ chế, giám sát các lô bị khóa do không đạt phân loại hoặc có cờ cảnh báo sửa hạng AI, đồng thời có quyền kích hoạt lệnh thu hồi sự cố ở bất kỳ thời điểm nào.
- **Người tiêu dùng (không cần đăng nhập):** Quét mã QR trên bao bì sản phẩm bằng điện thoại thông minh để xem toàn bộ hành trình lô rau, hạng chất lượng AI kèm ảnh gốc và bản đồ nhiệt vùng lỗi, các chứng nhận an toàn liên quan và trạng thái tự động đối chiếu toàn vẹn mã băm.

Hình @fig:usecase minh họa tổng quan các nhóm chức năng tương tác chính giữa các tác nhân trong chuỗi cung ứng, làm cơ sở ánh xạ vào mô hình ba tổ chức và nhóm người tiêu dùng nêu trên.

![Biểu đồ usecase tổng quát của hệ thống](../../assets/minh-hoa/chuong-3/usecase.png){#fig:usecase width=15}

### Yêu cầu chức năng

1. **Quản lý tài khoản định danh tổ chức và phân quyền:** Cấp tài khoản xác thực gắn với từng tổ chức (`CoopOrg`, `SupplyOrg`, `RegulatorOrg`), bảo đảm mỗi bên chỉ được thực hiện đúng các thao tác thuộc công đoạn mình phụ trách.
2. **Tạo lô rau và ghi nhật ký canh tác:** Cho phép hợp tác xã khởi tạo mã lô, ghi giống rau, nhật ký canh tác, ảnh chụp vườn trồng, thông tin thu hoạch và chỉ định đơn vị nhận bàn giao.
3. **Xác nhận bàn giao hai bên theo đúng đơn vị nhận:** Khi chuyển giao lô hàng, hệ thống kiểm tra danh tính đơn vị xác nhận phải khớp đúng với đơn vị đã được bên giao chỉ định trước khi chuyển quyền quản lý lô hàng.
4. **Phân loại chất lượng ngoại quan bằng AI kèm giải thích vùng lỗi:** Cho phép đơn vị sơ chế tải ảnh mẫu lô rau để dịch vụ AI dự đoán hạng chất lượng (Loại 1, Loại 2, Loại bỏ), điểm chất lượng, độ tin cậy và sinh bản đồ nhiệt Grad-CAM. Nhân viên có thể chấp nhận hoặc ghi đè kèm lý do bắt buộc; trường hợp nâng hạng sẽ tự động gắn cờ cảnh báo để cơ quan kiểm định giám sát, còn lô bị xếp Loại bỏ sẽ bị khóa chặn đóng gói.
5. **Đóng gói, phát hành mã QR và cập nhật phân phối:** Chỉ cho phép đóng gói và tạo mã QR cho các lô đã vượt qua khâu phân loại đạt yêu cầu, kiểm soát tổng khối lượng đóng gói không vượt khối lượng thu hoạch, đồng thời cập nhật các mốc vận chuyển và bày bán.
6. **Gắn chứng nhận an toàn và kích hoạt thu hồi sự cố:** Cho phép cơ quan kiểm định tải lên giấy chứng nhận VietGAP hoặc phiếu kiểm nghiệm ở giai đoạn canh tác hoặc sau sơ chế, theo dõi các lô cảnh báo và phát lệnh thu hồi ngay khi phát hiện rủi ro ở bất kỳ thời điểm nào.
7. **Tra cứu công khai qua mã QR và đối chiếu toàn vẹn:** Cho phép người tiêu dùng xem hành trình lô hàng, hạng chất lượng kèm ảnh gốc và bản đồ nhiệt, chứng nhận an toàn và kết quả tự động so khớp mã băm với sổ cái Blockchain.

### Yêu cầu phi chức năng và tuân thủ quy định

Bên cạnh các chức năng cốt lõi, hệ thống tham khảo cần đáp ứng năm yêu cầu phi chức năng sau:

- **Chống sửa đổi dữ liệu sau khi ghi:** Lịch sử sự kiện, kết quả phân loại chất lượng và mã băm tài liệu minh chứng không thể bị một đơn vị đơn lẻ tự ý chỉnh sửa sau khi đã xác nhận lên sổ cái.
- **Minh bạch và khả năng hậu kiểm:** Mọi quyết định phân hạng AI đều đi kèm ảnh gốc và bản đồ nhiệt giải thích; mọi thao tác ghi đè đều lưu dấu vết lý do và cờ cảnh báo để cơ quan kiểm định rà soát.
- **Gọn nhẹ và dễ dùng cho cơ sở nhỏ:** Ứng dụng web thử nghiệm hoạt động mượt trên trình duyệt phổ thông, không yêu cầu phần cứng chuyên dụng đắt tiền và không phát sinh phí giao dịch tiền mã hóa.
- **Phản hồi nhanh khi quét mã và phân loại ảnh:** Tốc độ tra cứu mã QR ổn định nhờ tách lưu trữ tệp lớn ra ngoài chuỗi, đồng thời mô hình AI gọn nhẹ cho thời gian suy luận phù hợp thao tác tại kho sơ chế.
- **Tuân thủ chuẩn và quy định hiện hành:** Cấu trúc mã lô, sự kiện truy xuất và tem mã QR hướng tới tương thích với chuẩn GS1, TCVN 13275:2020 và nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN.

## Kiến trúc tổng quát đề xuất

Từ bộ yêu cầu đã phân tích, tôi kế thừa khung kiến trúc nhiều lớp trong nghiên cứu của Feng và các cộng sự, đồng thời tinh giản phần thu thập dữ liệu và tích hợp thêm khối dịch vụ AI phân loại chất lượng cho phù hợp với chuỗi rau củ quy mô vừa và nhỏ.

### Tổng quan mô hình kiến trúc năm lớp tích hợp dịch vụ AI

Kiến trúc đề xuất tổ chức hệ thống theo năm lớp xếp chồng gồm: lớp thu thập dữ liệu, lớp lưu trữ ngoài chuỗi, lớp sổ cái Blockchain, lớp ứng dụng và dịch vụ (tích hợp khối dịch vụ AI), và lớp truy xuất người dùng.

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=15}

Sơ đồ ở hình @fig:kien-truc-5-lop minh họa khung phân lớp tổng quát của hệ thống truy xuất nguồn gốc. Trong thiết kế chi tiết cho hệ thống tham khảo, tôi bổ sung **khối dịch vụ AI phân loại chất lượng** ngay tại tầng ứng dụng và dịch vụ (Lớp 4), đóng vai trò cầu nối xử lý hình ảnh giữa ứng dụng web, kho tệp phân tán IPFS (Lớp 2) và sổ cái Hyperledger Fabric 2.5 (Lớp 3). Cách tách khối dịch vụ AI độc lập giúp dễ dàng cập nhật phiên bản mô hình mà không phải thay đổi cấu trúc sổ cái lõi.

### Chức năng từng lớp và ánh xạ yêu cầu

Mỗi lớp trong kiến trúc đảm nhận một nhóm nhiệm vụ cụ thể tương ứng với các yêu cầu đã xác định:

- **Lớp 1 – Thu thập dữ liệu tại chuỗi cung ứng:** Đáp ứng yêu cầu dễ dùng và chi phí thấp thông qua biểu mẫu nhập liệu trực tuyến, chụp ảnh mẫu rau tại vườn hoặc kho sơ chế và quét mã QR khi bàn giao. Hướng kết nối cảm biến IoT đo nhiệt độ vận tải được giữ ở mức giao diện mở rộng về sau.
- **Lớp 2 – Lưu trữ ngoài chuỗi (Off-chain):** Gồm kho tệp phân tán IPFS để lưu ảnh chụp vườn trồng, ảnh mẫu phân loại, ảnh bản đồ nhiệt Grad-CAM và phiếu chứng nhận PDF (mỗi tệp định danh bằng mã nội dung CID), kết hợp cơ sở dữ liệu quan hệ PostgreSQL để phục vụ truy vấn nhanh, tìm kiếm và lọc danh sách trên ứng dụng web thử nghiệm.
- **Lớp 3 – Sổ cái Blockchain (Hyperledger Fabric 2.5):** Đáp ứng yêu cầu chống sửa đổi và phân quyền rõ ràng. Hệ thống quản lý định danh (MSP) xác thực danh tính ba tổ chức (`CoopOrg`, `SupplyOrg`, `RegulatorOrg`); hợp đồng thông minh viết bằng TypeScript thực thi các quy tắc trình tự, bàn giao, phân loại AI và thu hồi trên kênh dùng chung `greentrace`.
- **Lớp 4 – Ứng dụng, cổng dịch vụ và dịch vụ AI:** Gồm máy chủ ứng dụng web kết nối sổ cái qua cơ chế Fabric Gateway tinh gọn, khối dịch vụ AI phân loại chất lượng ngoại quan (tiếp nhận ảnh mẫu, chạy suy luận hạng chất lượng kèm Grad-CAM, trả về kết quả để đẩy ảnh lên IPFS và ghi thông số lên Blockchain), cùng các giao diện quản trị theo vai trò tổ chức.
- **Lớp 5 – Truy xuất và giao tiếp người dùng:** Gồm tem mã QR gắn trên bao bì sản phẩm và trang web tra cứu công khai mở trực tiếp trên trình duyệt mà không cần cài ứng dụng hay đăng nhập, hiển thị rõ trạng thái toàn vẹn dữ liệu và cảnh báo nổi bật nếu lô hàng bị thu hồi.

## Mô hình dữ liệu và luồng nghiệp vụ

Trên cơ sở kiến trúc tổng quát, tôi cụ thể hóa mô hình thực thể, nguyên tắc phân tách dữ liệu on-chain và off-chain, tám chức năng cốt lõi của hợp đồng thông minh cùng các luồng nghiệp vụ chính.

### Mô hình thực thể và phân tách dữ liệu on-chain và off-chain

Dựa theo nguyên tắc ghi nhận theo sự kiện của chuẩn GS1 EPCIS và yêu cầu "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN, tôi tổ chức mô hình thực thể liên kết theo chuẩn Chen xoay quanh năm thực thể nền tảng gồm tổ chức tham gia, lô rau, sự kiện chuỗi cung ứng, chứng nhận kiểm định và nhật ký chi tiết ngoài chuỗi, như minh họa ở hình @fig:mo-hinh-du-lieu.

![Sơ đồ mô hình dữ liệu thực thể liên kết của hệ thống](../../assets/minh-hoa/chuong-3/mo-hinh-du-lieu.png){#fig:mo-hinh-du-lieu width=15}

Quan sát hình @fig:mo-hinh-du-lieu cho thấy một tổ chức sản xuất khởi tạo nhiều lô rau; mỗi lô rau trải qua nhiều sự kiện canh tác, bàn giao, sơ chế, phân phối và có thể gắn nhiều chứng nhận kiểm định. Mối quan hệ nhiều – nhiều giữa tổ chức và sự kiện phản ánh cơ chế xác nhận hai bên khi bàn giao. Trong hệ thống tham khảo tích hợp AI, hồ sơ lô rau và nhật ký chi tiết ngoài chuỗi được mở rộng thêm nhóm thuộc tính đánh giá chất lượng ngoại quan (kết quả đề xuất từ mô hình, hạng chốt cuối, lý do ghi đè cùng mã lưu trữ ảnh mẫu và bản đồ nhiệt).

Để giữ sổ cái gọn nhẹ mà vẫn bảo đảm khả năng tự động kiểm chứng tính nguyên vẹn của dữ liệu hiển thị, bảng @tbl:phan-tach-du-lieu quy định rõ thành phần lưu on-chain và off-chain.

Table: Phân tách dữ liệu lưu trữ on-chain và off-chain {#tbl:phan-tach-du-lieu}
| Nhóm dữ liệu | Vị trí lưu trữ | Dữ liệu cụ thể | Lý do lựa chọn |
|---|---|---|---|
| Định danh lô và trạng thái | On-chain (Blockchain) | Mã lô, mã tổ chức tạo, giống rau, khối lượng thu hoạch và đóng gói, trạng thái lô (đang canh tác, chờ bàn giao, đã phân loại, bị khóa, đang bán, thu hồi) | Dữ liệu gọn, cần chống sửa đổi và truy cứu nhanh khi kiểm tra hoặc thu hồi |
| Sự kiện bàn giao và chữ ký | On-chain (Blockchain) | Mã sự kiện, loại sự kiện, thời gian, mã bên giao, mã đơn vị nhận chỉ định, xác nhận danh tính hai bên | Bảo đảm rõ trách nhiệm "một bước trước – một bước sau" và tránh xác nhận nhầm |
| Kết quả phân loại chất lượng AI | On-chain (Blockchain) | Hạng do AI đề xuất, hạng chốt cuối, điểm chất lượng, độ tin cậy, phiên bản mô hình, mã lưu trữ IPFS của ảnh gốc và bản đồ nhiệt, trạng thái ghi đè, lý do ghi đè và cờ cảnh báo | Cố định bằng chứng đánh giá ngoại quan, hỗ trợ cơ quan kiểm định giám sát hành vi sửa hạng |
| Mã kiểm chứng tài liệu gốc | On-chain (Blockchain) | Mã nội dung IPFS (CID), giá trị băm SHA-256 của nhật ký chi tiết, phiếu chứng nhận và biên bản thu hồi | Dùng để đối chiếu tự động xem tệp ngoài chuỗi có bị chỉnh sửa hay không |
| Hình ảnh và chứng từ PDF | Off-chain (IPFS) | Ảnh chụp vườn trồng, ảnh mẫu rau phân loại AI, ảnh bản đồ nhiệt Grad-CAM, bản quét chứng nhận VietGAP và phiếu kiểm nghiệm | Tệp nhị phân dung lượng lớn, lưu trên IPFS vừa tránh làm nặng sổ cái vừa kiểm chứng được qua CID |
| Nhật ký chi tiết và tra cứu nhanh | Off-chain (PostgreSQL / IPFS) | Nhật ký chăm sóc chi tiết, ghi chú vận chuyển, dữ liệu chỉ mục tìm kiếm và thông tin tài khoản giao diện | Bản ghi dài, cần truy vấn lọc nhanh cho giao diện web thử nghiệm; mã băm tổng hợp vẫn đối chiếu lên chuỗi |

Nhờ phân tách rõ theo bảng @tbl:phan-tach-du-lieu, mỗi giao dịch trên sổ cái chỉ lưu các trường dữ liệu cốt lõi và mã kiểm chứng ngắn gọn, giúp hệ thống vận hành ổn định trên hạ tầng máy tính phổ thông.

### Thiết kế hợp đồng thông minh

Trên nền tảng Hyperledger Fabric 2.5, toàn bộ quy tắc kiểm soát nghiệp vụ dùng chung được cài đặt trong hợp đồng thông minh viết bằng TypeScript. Tôi thiết kế hợp đồng gồm tám chức năng cốt lõi với cơ chế kiểm tra quyền theo tổ chức và trạng thái nghiêm ngặt:

1. **Tạo lô rau mới:** Chỉ tài khoản thuộc hợp tác xã sản xuất (`CoopOrg`) mới được phép khởi tạo lô mới với mã định danh duy nhất, giống rau, thời điểm gieo trồng và mã lưu trữ nhật ký canh tác ban đầu.
2. **Ghi nhận sự kiện thu hoạch, vận chuyển và bày bán:** Ghi các mốc sự kiện theo đúng trình tự công đoạn (như thu hoạch kèm khối lượng, đề xuất bàn giao có chỉ định đích danh mã đơn vị nhận, cập nhật vận chuyển và trạng thái bày bán) kèm mã băm nhật ký chi tiết.
3. **Xác nhận bàn giao khớp đúng đơn vị nhận:** Kiểm tra danh tính tổ chức và tài khoản gọi giao dịch phải trùng khớp hoàn toàn với đơn vị nhận đã được chỉ định ở bước bàn giao, tránh nhầm lẫn giữa nhiều tài khoản trong cùng hệ thống; sau khi xác nhận hợp lệ, quyền tiếp quản lô hàng chuyển sang đơn vị nhận.
4. **Ghi nhận kết quả phân loại chất lượng AI:** Cho phép đơn vị sơ chế (`SupplyOrg`) lưu hạng do AI đề xuất, hạng chốt cuối, điểm chất lượng, độ tin cậy, phiên bản mô hình cùng mã lưu trữ IPFS của ảnh gốc và bản đồ nhiệt. Nếu hạng chốt là Loại bỏ, hợp đồng tự động khóa lô hàng để ngăn đưa vào đóng gói; nếu nhân viên tự ghi đè nâng hạng so với đề xuất của AI, hợp đồng yêu cầu bắt buộc có lý do và tự động gắn cờ cảnh báo để cơ quan kiểm định theo dõi.
5. **Đóng gói và phát hành mã QR:** Chỉ đơn vị sơ chế, đóng gói (`SupplyOrg`) mới được gọi sau khi lô hàng đã hoàn tất phân loại chất lượng ở mức đạt yêu cầu (không bị khóa và không trong trạng thái thu hồi), đồng thời hợp đồng kiểm tra tổng khối lượng đóng gói không được vượt quá khối lượng thu hoạch đã ghi nhận.
6. **Gắn chứng nhận an toàn thực phẩm:** Chỉ cơ quan kiểm định và quản lý (`RegulatorOrg`) được phép gắn mã lưu trữ IPFS và mã băm của chứng nhận VietGAP hoặc phiếu kiểm nghiệm mẫu vào hồ sơ lô rau ở giai đoạn canh tác hoặc sau sơ chế.
7. **Kích hoạt lệnh thu hồi sự cố:** Chỉ cơ quan kiểm định (`RegulatorOrg`) được phép thực hiện ở bất kỳ thời điểm nào trong vòng đời lô rau khi phát hiện rủi ro an toàn; hợp đồng lập tức chuyển trạng thái lô sang thu hồi, ghi nhận lý do cùng mã băm biên bản và chặn mọi thao tác đóng gói hoặc phân phối tiếp theo.
8. **Tra cứu lịch sử và thông số kiểm chứng:** Chức năng chỉ đọc cho phép ứng dụng tra cứu lấy toàn bộ lịch sử sự kiện, thông tin phân loại chất lượng AI, danh sách chứng nhận an toàn, cờ cảnh báo, trạng thái lô và các mã băm chuẩn mà không tạo giao dịch ghi mới trên sổ cái.

Đưa trực tiếp tám nhóm quy tắc này vào hợp đồng thông minh giúp ngăn chặn sai sót trình tự, hạn chế gian lận khối lượng hoặc cố ý bỏ qua kết quả phân loại không đạt mà không phụ thuộc vào khâu duyệt tập trung.

### Luồng nghiệp vụ chính và cơ chế kiểm soát dữ liệu đầu vào

Để giảm thiểu rủi ro bài toán dữ liệu đầu vào đã phân tích ở Chương 2, tôi kết hợp hai cơ chế kiểm soát bổ trợ nhau là **xác nhận bàn giao hai bên khớp đúng đơn vị nhận** và **phân loại chất lượng ngoại quan bằng AI có lưu bằng chứng trực quan**. Hình @fig:luong-ghi-nhan minh họa trình tự trao đổi thông tin nền tảng trong luồng ghi nhận và xác nhận bàn giao lô rau.

![Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau](../../assets/minh-hoa/chuong-3/luong-ghi-nhan.png){#fig:luong-ghi-nhan width=15}

Kết hợp sơ đồ ở hình @fig:luong-ghi-nhan với khâu kiểm định chất lượng tại cơ sở sơ chế, luồng nghiệp vụ từ thu hoạch đến đóng gói trong hệ thống tham khảo diễn ra theo sáu bước chính:

1. **Bước 1 – Ghi nhận thu hoạch và đề nghị bàn giao:** Hợp tác xã (`CoopOrg`) ghi nhận khối lượng thu hoạch, tải ảnh vườn trồng và nhật ký canh tác, đồng thời chỉ định đích danh đơn vị nhận hàng (`SupplyOrg`).
2. **Bước 2 – Lưu tệp ngoài chuỗi và ghi đề nghị lên sổ cái:** Ứng dụng lưu ảnh và nhật ký lên IPFS cùng PostgreSQL để nhận mã CID và giá trị băm SHA-256, sau đó ký giao dịch gửi đề nghị bàn giao lên sổ cái ở trạng thái chờ xác nhận.
3. **Bước 3 – Kiểm tra thực tế và xác nhận khớp đơn vị nhận:** Khi nhận lô rau tại kho sơ chế, nhân viên của đơn vị nhận đối chiếu khối lượng thực tế và gửi xác nhận tiếp nhận. Hợp đồng thông minh kiểm tra khớp đúng danh tính đơn vị được chỉ định trước khi ghi nhận hoàn tất bàn giao.
4. **Bước 4 – Phân loại chất lượng ngoại quan bằng AI:** Nhân viên sơ chế tải ảnh mẫu lô rau lên ứng dụng web. Dịch vụ AI thực hiện suy luận để trả về hạng đề xuất (Loại 1, Loại 2 hoặc Loại bỏ), điểm chất lượng, độ tin cậy cùng bản đồ nhiệt Grad-CAM khoanh nổi vùng hư hỏng hoặc dập úa.
5. **Bước 5 – Xác nhận hoặc ghi đè và lưu kết quả lên sổ cái:** Ảnh mẫu gốc và ảnh bản đồ nhiệt được lưu lên IPFS. Nhân viên chấp nhận hạng đề xuất hoặc thực hiện ghi đè kèm lý do bắt buộc, sau đó ghi kết quả lên hợp đồng thông minh. Hệ thống tự động khóa lô nếu xếp Loại bỏ và gắn cờ cảnh báo nếu có thao tác sửa nâng hạng.
6. **Bước 6 – Đóng gói, phát hành mã QR và phân phối:** Với các lô đạt chất lượng và khớp giới hạn khối lượng thu hoạch, đơn vị sơ chế thực hiện đóng gói, sinh mã QR gắn lên bao bì và tiếp tục cập nhật các sự kiện vận chuyển, bày bán.

Song song với luồng ghi nhận, hình @fig:luong-thu-hoi trình bày luồng tra cứu công khai qua mã QR của người tiêu dùng và luồng truy tìm ngược để kích hoạt thu hồi của cơ quan kiểm định.

![Sơ đồ luồng tra cứu mã QR và truy vết thu hồi khi có sự cố](../../assets/minh-hoa/chuong-3/luong-thu-hoi.png){#fig:luong-thu-hoi width=15}

Theo phần A của hình @fig:luong-thu-hoi, luồng tra cứu mã QR của người tiêu dùng gồm bốn bước:

1. **Bước 1:** Người tiêu dùng quét mã QR trên bao bì sản phẩm bằng điện thoại mà không cần đăng nhập tài khoản.
2. **Bước 2:** Trang tra cứu gọi dịch vụ đọc lịch sử lô hàng từ sổ cái Hyperledger Fabric để lấy danh sách sự kiện, thông tin phân loại chất lượng AI, chứng nhận an toàn, trạng thái lô và các mã băm gốc.
3. **Bước 3:** Hệ thống tải ảnh vườn trồng, ảnh mẫu phân loại, bản đồ nhiệt Grad-CAM và phiếu chứng nhận từ IPFS, đồng thời tự động tính và đối chiếu mã băm với giá trị lưu trên sổ cái.
4. **Bước 4:** Màn hình hiển thị đầy đủ hành trình lô rau, hạng chất lượng AI kèm ảnh gốc và bản đồ nhiệt giải thích, chứng nhận an toàn, kết quả xác minh toàn vẹn dữ liệu và cảnh báo nổi bật nếu lô hàng đang bị thu hồi.

Tương ứng, phần B của hình @fig:luong-thu-hoi mô tả luồng giám sát, truy tìm ngược và thu hồi khi phát sinh sự cố:

1. **Bước 1:** Cơ quan kiểm định (`RegulatorOrg`) phát hiện mẫu rau không đạt chuẩn qua kiểm nghiệm thực tế, hoặc phát hiện dấu hiệu bất thường khi rà soát các lô bị khóa và các lô có cờ cảnh báo sửa hạng AI trên hệ thống.
2. **Bước 2:** Cán bộ kiểm định tra ngược lịch sử lô hàng trên sổ cái để xác định đúng hợp tác xã nguồn, đơn vị sơ chế – phân phối và các kiện hàng thuộc cùng lô.
3. **Bước 3:** Cơ quan kiểm định kích hoạt lệnh thu hồi trên hợp đồng thông minh ở bất kỳ thời điểm nào kèm lý do và mã băm biên bản kiểm tra, lập tức chuyển trạng thái lô sang thu hồi.
4. **Bước 4:** Hệ thống chặn mọi thao tác đóng gói hoặc phân phối tiếp theo đối với lô bị thu hồi, đồng thời hiển thị ngay cảnh báo thu hồi khi người tiêu dùng quét mã QR.

## Lý do lựa chọn công nghệ

Để lựa chọn hạ tầng phù hợp cho ứng dụng web thử nghiệm và bám sát điều kiện của chuỗi cung ứng nhỏ, tôi đánh giá đối chiếu các phương án sổ cái và lựa chọn ngăn xếp công nghệ đồng bộ giữa các tầng.

### Lựa chọn nền tảng Blockchain và mô hình mạng ba tổ chức

Bảng @tbl:lua-chon-cong-nghe so sánh ba phương án quản lý dữ liệu gồm cơ sở dữ liệu tập trung truyền thống, Public Blockchain (Ethereum mạng chính) và Consortium Blockchain (Hyperledger Fabric 2.5 LTS) theo năm tiêu chí kỹ thuật và vận hành.

Table: So sánh các phương án công nghệ cho hệ thống đề xuất {#tbl:lua-chon-cong-nghe}
| Tiêu chí so sánh | CSDL tập trung truyền thống | Public Blockchain (Ethereum) | Consortium Blockchain (Hyperledger Fabric 2.5) |
|---|---|---|---|
| Niềm tin và chống sửa đổi đa bên | Thấp (phụ thuộc một đơn vị quản trị) | Rất cao (mạng công khai toàn cầu) | Cao (nhiều tổ chức trong chuỗi cùng xác thực) |
| Chi phí giao dịch vận hành | Thấp và ổn định | Cao, biến động theo phí gas | Không có phí tiền mã hóa, phí máy chủ ổn định |
| Hiệu năng và độ trễ | Rất cao | Thấp, dễ nghẽn khi mạng quá tải | Cao, độ trễ thấp nhờ đồng thuận Raft gọn nhẹ |
| Kiểm soát định danh và quyền ghi | Quản lý nội bộ, khó minh bạch đa bên | Ẩn danh, mọi dữ liệu công khai | Chặt chẽ nhờ định danh tổ chức (MSP) và phân quyền |
| Mức độ phù hợp chuỗi rau củ nhỏ | Không giải quyết được bài toán niềm tin | Khó khả thi do phí gas và lộ thông tin | Phù hợp khi tinh gọn mô hình liên minh ba tổ chức |

Từ bảng @tbl:lua-chon-cong-nghe, tôi lựa chọn **Consortium Blockchain trên nền tảng Hyperledger Fabric 2.5 LTS** vì nền tảng này vừa bảo đảm tính bất biến đa bên, không phát sinh phí tiền mã hóa, đạt độ trễ thấp nhờ cơ chế đồng thuận Raft, vừa hỗ trợ quản lý danh tính rõ ràng theo từng tổ chức.

Về cách tổ chức mạng để không gây gánh nặng hạ tầng cho hộ nông dân riêng lẻ, mô hình liên minh được vận hành ở cấp tổ chức, như minh họa tổng quan ở hình @fig:to-chuc-mang-blockchain.

![Sơ đồ tổ chức mạng Consortium Blockchain cho chuỗi cung ứng rau củ](../../assets/minh-hoa/chuong-3/to-chuc-mang-blockchain.png){#fig:to-chuc-mang-blockchain width=15}

Sơ đồ ở hình @fig:to-chuc-mang-blockchain thể hiện kiến trúc tổ chức mạng liên minh tổng quát với bộ phận quản lý định danh (CA/MSP), cụm sắp xếp giao dịch dùng đồng thuận Raft và khả năng mở rộng tách kênh riêng khi cần bảo mật dữ liệu thương mại. Trong phạm vi hệ thống tham khảo cho chuỗi rau củ quy mô nhỏ, tôi tinh gọn hạ tầng còn đúng **ba tổ chức** gồm Hợp tác xã sản xuất (`CoopOrg`), Đơn vị sơ chế – đóng gói – phân phối (`SupplyOrg`) và Cơ quan kiểm định – quản lý (`RegulatorOrg`) cùng vận hành trên **một kênh dùng chung (`greentrace`)**. Cách tinh gọn này vừa bảo đảm đầy đủ ba vai trò độc lập để kiểm soát chéo (sản xuất, lưu thông và giám sát), vừa giảm số lượng nút mạng và độ phức tạp cấu hình khi triển khai thực tế; hộ nông dân chỉ cần thao tác qua tài khoản do hợp tác xã cấp mà không phải tự quản trị máy chủ.

### Lựa chọn ngăn xếp công nghệ cho hệ thống tham khảo

Để bảo đảm tính đồng bộ, khả năng chạy ổn định trên máy tính cấu hình phổ thông và thuận tiện bảo trì cho ứng dụng web thử nghiệm, tôi lựa chọn ngăn xếp công nghệ theo từng tầng như sau:

- **TypeScript thống nhất cho lớp Blockchain, máy chủ ứng dụng và giao diện web:** Hợp đồng thông minh trên Hyperledger Fabric 2.5, máy chủ ứng dụng (kết nối trực tiếp tới mạng sổ cái thông qua giao diện Fabric Gateway tinh gọn) và giao diện web hiện đại đều được xây dựng bằng TypeScript. Việc thống nhất một ngôn ngữ định kiểu chặt giữa các tầng giúp đồng bộ cấu trúc dữ liệu lô hàng, giảm lỗi chuyển đổi định dạng và rút ngắn thời gian phát triển cũng như kiểm thử.
- **Python cho dịch vụ AI thị giác máy tính:** Khối phân loại chất lượng ngoại quan được tách thành dịch vụ độc lập bằng Python để tận dụng hệ sinh thái thư viện học sâu và xử lý ảnh phong phú. Dịch vụ sử dụng kiến trúc gọn nhẹ như MobileNetV3 kết hợp kỹ thuật học chuyển giao và bản đồ kích hoạt lớp Grad-CAM, giúp mô hình suy luận nhanh và ổn định trên cấu hình máy tính phổ thông mà không bắt buộc phải đầu tư phần cứng chuyên dụng đắt tiền.
- **IPFS và PostgreSQL cho lớp lưu trữ ngoài chuỗi:** IPFS được dùng để lưu các tệp hình ảnh (ảnh vườn trồng, ảnh mẫu rau, bản đồ nhiệt Grad-CAM) và chứng từ PDF theo địa chỉ băm nội dung CID, bảo đảm khả năng tự động kiểm chứng toàn vẹn với sổ cái Blockchain. Song song đó, hệ quản trị cơ sở dữ liệu quan hệ PostgreSQL lưu trữ các thông tin chỉ mục, tài khoản ứng dụng và nhật ký chi tiết phục vụ tìm kiếm, lọc và tổng hợp nhanh trên giao diện web thử nghiệm.
