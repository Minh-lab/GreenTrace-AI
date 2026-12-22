# Lựa chọn công nghệ và kiến trúc hệ thống

## Lựa chọn Blockchain liên minh với Hyperledger Fabric

- **Sổ cái phân tán (Distributed Ledger):** Là cơ sở dữ liệu được đồng bộ hóa trên nhiều nút mạng (node) độc lập, không phụ thuộc vào một máy chủ trung tâm.
- **Consortium Blockchain (Mạng liên minh):** Khác với *Public Blockchain* (như Bitcoin, Ethereum) mở tự do và tốn phí giao dịch biến động, Consortium Blockchain chỉ cho phép các đơn vị được xác thực (HTX, sơ chế, điểm bán, cơ quan kiểm định) tham gia. Mạng không dùng tiền mã hóa, vận hành ổn định và tiết kiệm chi phí.
- **Cơ chế đồng thuận Raft (Consensus Mechanism):** Quy tắc giúp các máy chủ thống nhất dữ liệu mà không cần đào khối tốn điện như Bitcoin, giúp xác nhận giao dịch rất nhanh.
- **Kênh riêng (Channels) và Quản lý danh tính (MSP):** Cho phép bảo mật các dữ liệu thương mại nhạy cảm (như giá bán buôn, hợp đồng cung ứng) trong một "kênh riêng" giữa HTX và cửa hàng mà không lộ ra toàn mạng.

![Sơ đồ tổ chức mạng Consortium Blockchain cho chuỗi cung ứng rau củ](../../assets/minh-hoa/chuong-3/to-chuc-mang-blockchain.png){#fig:to-chuc-mang width=13.5}

## Mô hình kết hợp On-chain và Off-chain với IPFS

- **Lưu trữ On-chain (trên chuỗi):** Ghi dữ liệu trực tiếp vào các khối Blockchain. Do dung lượng on-chain hạn chế, hệ thống chỉ lưu thông tin cốt lõi (mã lô, ngày thu hoạch, mã sự kiện, mã băm) với dung lượng chỉ vài trăm byte mỗi giao dịch.
- **Lưu trữ Off-chain (ngoài chuỗi với IPFS):** **IPFS** (*InterPlanetary File System*) là hệ thống tệp phân tán ngang hàng dùng để lưu các tệp nặng (ảnh vườn rau, ảnh đóng gói, bản quét chứng nhận VietGAP PDF).
- **Mã CID (Content Identifier) và Hàm băm SHA-256:** Mỗi tệp trên IPFS được gán một mã định danh **CID** sinh ra từ chính nội dung tệp. Mã CID và giá trị **băm SHA-256** này được lưu on-chain làm "dấu vân tay số"; nếu tệp trên IPFS bị sửa đổi dù chỉ một ký tự hay một pixel, mã băm sẽ sai lệch ngay lập tức khi đối chiếu.

![Cơ chế kết nối lưu trữ on-chain trên Blockchain và off-chain trên IPFS (Nguồn: Prashar et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-sust2020-fig2.png){#fig:onchain-offchain width=13.5}

## Kiến trúc tổng quát năm lớp

- **Lớp 1 (Thu thập dữ liệu):** Nhập liệu biểu mẫu tối giản trên điện thoại di động và sẵn sàng cổng nhận dữ liệu từ cảm biến nhiệt độ (IoT) cho xe lạnh.
- **Lớp 2 (Lưu trữ ngoài chuỗi):** Kho tệp IPFS và cơ sở dữ liệu (CSDL) quan hệ.
- **Lớp 3 (Sổ cái Blockchain):** Chạy hợp đồng thông minh (**Chaincode** – đoạn mã tự động kiểm tra quyền ghi và quy tắc nghiệp vụ), đồng thuận Raft và kênh riêng.
- **Lớp 4 (Ứng dụng và Cổng API):** Chuẩn hóa sự kiện theo chuẩn quốc tế **GS1 EPCIS** và kết nối theo Thông tư số 02/2024/TT-BKHCN.
- **Lớp 5 (Truy xuất người dùng):** Mã QR theo tiêu chuẩn quốc gia **TCVN 13275:2020** và trang tra cứu trực tiếp trên trình duyệt điện thoại.

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=13.5}
