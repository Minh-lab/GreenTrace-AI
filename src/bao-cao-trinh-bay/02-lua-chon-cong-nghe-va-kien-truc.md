# Lựa chọn công nghệ và kiến trúc hệ thống

## Blockchain liên minh với Hyperledger Fabric 2.5 LTS

- **Sổ cái phân tán và mạng liên minh:** Khác với Blockchain công khai mở tự do và tốn phí giao dịch biến động, **Hyperledger Fabric 2.5 LTS** chỉ cho phép các đơn vị được xác thực tham gia, không dùng tiền mã hóa và giữ chi phí vận hành ổn định.
- **Ba tổ chức trên một kênh dùng chung:** Mạng được đồng vận hành bởi **Hợp tác xã**, **Đơn vị sơ chế – đóng gói – phân phối** và **Cơ quan kiểm định** trên một kênh dùng chung (`greentrace`), kết hợp quản lý danh tính tổ chức (MSP) và cơ chế đồng thuận Raft gọn nhẹ để xác nhận giao dịch nhanh.

![Sơ đồ tổ chức mạng Consortium Blockchain cho chuỗi cung ứng rau củ](../../assets/minh-hoa/chuong-3/to-chuc-mang-blockchain.png){#fig:to-chuc-mang width=13.5}

## Lưu trữ kết hợp và AI phân loại chất lượng

- **Lưu trữ trên chuỗi và ngoài chuỗi (IPFS + PostgreSQL):** Sổ cái chỉ lưu thông tin cốt lõi của lô rau, trạng thái, hạng chất lượng, chữ ký bàn giao và mã băm đối chiếu. Ảnh rau củ, bản đồ nhiệt Grad-CAM và bản quét chứng nhận lưu trên **IPFS** (định danh theo nội dung bằng mã CID), còn dữ liệu nghiệp vụ chi tiết và thông tin nội bộ lưu tại **PostgreSQL**.
- **AI thị giác máy tính kèm bản đồ nhiệt Grad-CAM:** Mô hình mạng nơ-ron tích chập gọn nhẹ phân loại chất lượng ngoại quan rau củ thành ba mức (**Loại 1**, **Loại 2**, **Loại bỏ**), đồng thời sinh **bản đồ nhiệt Grad-CAM** khoanh rõ vùng dập nát, héo úa hoặc sâu bệnh bề mặt để người vận hành và người mua dễ kiểm chứng căn cứ đánh giá.

![Cơ chế kết nối lưu trữ on-chain trên Blockchain và off-chain trên IPFS (Nguồn: Prashar et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-sust2020-fig2.png){#fig:onchain-offchain width=13.5}

## Kiến trúc tổng quát năm lớp

- **Lớp 1 (Thu thập dữ liệu):** Giao diện web tối giản để ghi nhật ký canh tác, chụp ảnh mẫu rau tại khâu sơ chế và quét mã QR khi bàn giao.
- **Lớp 2 (Lưu trữ ngoài chuỗi):** Kho tệp phân tán **IPFS** lưu hình ảnh, ảnh Grad-CAM, phiếu kiểm định và **PostgreSQL** lưu nhật ký nghiệp vụ chi tiết.
- **Lớp 3 (Sổ cái Blockchain):** Nền tảng **Hyperledger Fabric 2.5 LTS** chạy hợp đồng thông minh kiểm soát phân quyền, trạng thái lô và đồng thuận Raft trên kênh `greentrace`.
- **Lớp 4 (Ứng dụng, API và dịch vụ AI):** Ứng dụng web thử nghiệm kết nối cổng API chuẩn hóa dữ liệu theo Thông tư số 02/2024/TT-BKHCN và dịch vụ AI phân loại chất lượng ngoại quan.
- **Lớp 5 (Truy xuất người dùng):** Tem mã QR trên bao bì và trang tra cứu công khai mở trực tiếp trên trình duyệt điện thoại, hiển thị hành trình lô rau, hạng chất lượng, ảnh Grad-CAM và kết quả đối chiếu toàn vẹn mã băm.

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=13.5}
