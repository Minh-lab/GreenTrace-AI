# Cơ chế vận hành và kịch bản minh họa

## Giải quyết Bài toán Oracle bằng xác nhận hai bên

- **Khái niệm Bài toán Oracle (Blockchain Oracle Problem):** Blockchain chỉ bảo đảm dữ liệu sau khi ghi không bị thay đổi, chứ không thể tự biết thông tin ngoài đời thực nhập vào có đúng hay không (nếu nhập sai thì hệ thống lưu bất biến dữ liệu sai).
- **Giải pháp xác nhận hai bên (Dual sign-off):** Tại mỗi điểm giao nhận hàng (ví dụ: HTX giao cho cơ sở sơ chế, hoặc xe lạnh giao cho cửa hàng), cả bên giao và bên nhận đều phải dùng tài khoản số xác thực của mình để ký duyệt thì sự kiện mới được chốt thành khối.

![Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau](../../assets/minh-hoa/chuong-3/luong-ghi-nhan.png){#fig:luong-ghi-nhan width=13.5}

## Kịch bản thực tế lô rau cải ngọt VietGAP

Xét lô rau cải ngọt VietGAP mã `RC-HTX01-20261115-01` (200 kg, đóng thành 400 gói) với hai luồng vận hành chính:

- **Truy xuất xuôi (Người tiêu dùng):** Quét tem QR trên gói rau để xem đầy đủ nguồn gốc; trang tra cứu tự động tải ảnh vườn và chứng nhận VietGAP từ IPFS về để đối chiếu mã băm với sổ cái Blockchain, bảo đảm tài liệu nguyên vẹn.
- **Truy xuất ngược và Thu hồi (Cơ quan kiểm định):** Khi phát hiện mẫu rau có dư lượng hóa chất vượt ngưỡng tại cửa hàng, cán bộ quét mã lô để tra ngược toàn bộ hành trình chỉ trong vài giây (thay vì mất nhiều ngày như cách truyền thống), gọi hàm `KichHoatThuHoi` để chuyển trạng thái sang `ThuHoi`, lập tức khoanh vùng đúng 400 gói của lô đó tại các điểm bán và hiển thị cảnh báo đỏ khi người mua quét tem.

![Sơ đồ luồng kịch bản minh họa lô rau cải ngọt VietGAP](../../assets/minh-hoa/chuong-4/luong-kich-ban-lo-rau.png){#fig:kich-ban-lo-rau width=13.5}
