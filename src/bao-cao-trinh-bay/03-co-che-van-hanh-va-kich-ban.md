# Cơ chế vận hành và kịch bản minh họa

## Bốn quy tắc kiểm soát cốt lõi

- **Xác nhận bàn giao hai bên khớp đúng danh tính:** Tại mỗi chặng chuyển giao, cả bên giao và bên nhận đều phải ký xác nhận; hợp đồng thông minh chỉ ghi nhận hoàn tất khi tài khoản xác nhận khớp đúng danh tính đơn vị nhận đã khai báo.
- **Tự động khóa lô không đạt chất lượng:** Khi kết quả phân loại AI là **Loại bỏ** hoặc cơ quan kiểm định ban hành lệnh thu hồi, hợp đồng thông minh tự động khóa lô hàng, chặn mọi bước đóng gói và phân phối tiếp theo.
- **Gắn cờ cảnh báo khi sửa nâng hạng AI:** Nhân viên sơ chế có thể hiệu chỉnh hạng chất lượng nếu cần thiết, nhưng mọi thao tác nâng hạng cao hơn đề xuất của AI đều bắt buộc nhập lý do và tự động gắn cờ cảnh báo trên sổ cái.
- **Đối chiếu toàn vẹn mã băm khi quét mã QR:** Khi người dùng tra cứu, hệ thống tự động tải ảnh gốc, ảnh Grad-CAM và phiếu chứng nhận từ IPFS để tính lại mã băm và so khớp với dấu vân tay lưu trên Blockchain.

![Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau](../../assets/minh-hoa/chuong-3/luong-ghi-nhan.png){#fig:luong-ghi-nhan width=13.5}

## Kịch bản kiểm chứng trên ứng dụng web thử nghiệm

Xét hành trình một lô rau cải ngọt VietGAP đi từ **Hợp tác xã** qua **Đơn vị sơ chế – đóng gói – phân phối** đến tay **Người tiêu dùng**, dưới sự giám sát của **Cơ quan kiểm định**:

- **Phân loại AI và truy xuất xuôi:** Sau khi xác nhận bàn giao hai bên từ Hợp tác xã sang cơ sở sơ chế, nhân viên tải ảnh mẫu rau lên để AI phân loại (**Loại 1**, **Loại 2**, **Loại bỏ**) kèm bản đồ nhiệt **Grad-CAM**. Lô đạt chuẩn được đóng gói, dán tem mã QR để người tiêu dùng quét xem toàn bộ hành trình, hạng chất lượng, xác nhận toàn vẹn mã băm và cảnh báo (nếu nhân viên có sửa nâng hạng AI).
- **Khóa lô tự động và truy vết thu hồi:** Nếu lô bị xếp **Loại bỏ**, sổ cái tự động khóa lô ngay tại khâu sơ chế. Trường hợp lô đã ra thị trường nhưng cơ quan kiểm định phát hiện mẫu vượt ngưỡng dư lượng hóa chất, cán bộ quét mã QR để tra ngược nguồn gốc, kích hoạt lệnh thu hồi nhằm khoanh vùng ngừng bán đúng lô sự cố và hiển thị cảnh báo đỏ khi người mua quét tem.

![Sơ đồ luồng kịch bản minh họa lô rau cải ngọt VietGAP](../../assets/minh-hoa/chuong-4/luong-kich-ban-lo-rau.png){#fig:kich-ban-lo-rau width=13.5}
