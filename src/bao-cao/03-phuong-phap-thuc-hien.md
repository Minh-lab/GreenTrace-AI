# Kết quả thiết kế mô hình đề xuất

## Tác nhân và chức năng chính

Hệ thống phục vụ sáu nhóm tác nhân (Hộ nông dân/HTX, Cơ sở sơ chế – đóng gói, Đơn vị vận chuyển, Cửa hàng bán lẻ, Cơ quan kiểm định – quản lý, Người tiêu dùng) với tám ca sử dụng (`UC1`–`UC8`) đáp ứng đầy đủ sáu yêu cầu chức năng (gồm quản lý tài khoản và phân quyền tổ chức) và tuân thủ chuẩn GS1, Thông tư số 02/2024/TT-BKHCN [@tt02_2024].

![Biểu đồ usecase tổng quát của hệ thống](../../assets/minh-hoa/chuong-3/usecase.png){#fig:usecase width=12}

## Kiến trúc năm lớp, dữ liệu và tổ chức mạng

- **Kiến trúc năm lớp:** (1) Thu thập dữ liệu (app di động tối giản, quét QR, cổng chờ IoT); (2) Lưu trữ off-chain (IPFS lưu ảnh/PDF + CSDL quan hệ kèm mã băm SHA-256/CID); (3) Sổ cái Blockchain (Hyperledger Fabric gồm MSP, chaincode và kênh riêng); (4) Ứng dụng và cổng API (chuẩn hóa GS1, kết nối Cổng quốc gia); (5) Truy xuất người dùng (tem QR TCVN 13275:2020 và trang web tra cứu công khai).

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=12}

- **Phân tách dữ liệu & hợp đồng thông minh:** On-chain chỉ lưu mã lô, trạng thái, sự kiện bàn giao kèm chữ ký hai bên và mã băm (vài trăm byte/giao dịch); ảnh, phiếu VietGAP và log nhiệt độ lưu off-chain. Chaincode gồm sáu hàm (`TaoLoRau`, `CapNhatSuKien`, `XacNhanBanGiao`, `GanChungNhan`, `KichHoatThuHoi`, `TruyXuatLichSu`), áp dụng **xác nhận hai bên (dual sign-off)** để hạn chế khai gian đầu vào.
- **Lựa chọn công nghệ & vận hành:** Chọn **Hyperledger Fabric + IPFS + mã QR** [@androulaki2018; @benet2014]. Bốn tổ chức (HTX, Sơ chế – Vận chuyển, Bán lẻ, Cơ quan kiểm định) đồng vận hành nút mạng trên kênh chung (`kenh-truy-xuat`) qua cụm sắp xếp Raft; giá bán và hợp đồng tách sang kênh riêng (`kenh-thuong-mai`), hộ nông dân chỉ dùng điện thoại qua tài khoản HTX cấp.
