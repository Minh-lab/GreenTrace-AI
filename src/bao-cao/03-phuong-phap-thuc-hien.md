# Kết quả thiết kế mô hình đề xuất

## Tác nhân và quy tắc nghiệp vụ cốt lõi

Hệ thống xoay quanh ba tổ chức đồng vận hành mạng sổ cái (**Hợp tác xã**, **Đơn vị sơ chế – đóng gói – phân phối**, **Cơ quan kiểm định**) và **Người tiêu dùng** tra cứu công khai qua mã QR, đáp ứng nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN [@tt02_2024] cùng chuẩn định danh GS1 [@gs1_epcis2022].

![Biểu đồ usecase tổng quát của hệ thống](../../assets/minh-hoa/chuong-3/usecase.png){#fig:usecase width=12}

Bốn quy tắc kiểm soát trọng yếu được thực thi xuyên suốt tầng ứng dụng và hợp đồng thông minh:

- **Xác nhận bàn giao hai bên khớp danh tính:** Khi chuyển giao lô rau giữa các chặng, chỉ đúng tài khoản thuộc tổ chức nhận đã chỉ định mới có quyền xác nhận tiếp nhận trên sổ cái.
- **Tự động khóa lô không đạt chất lượng:** Lô rau bị AI xếp hạng **Loại bỏ** hoặc bị cơ quan kiểm định ra lệnh thu hồi sẽ tự động chuyển sang trạng thái khóa, chặn mọi thao tác đóng gói và phân phối tiếp theo.
- **Gắn cờ cảnh báo khi sửa nâng hạng AI:** Nhân viên sơ chế có thể hiệu chỉnh hạng chất lượng khi cần thiết, nhưng mọi thao tác nâng hạng cao hơn đề xuất của AI đều bắt buộc ghi lý do và tự động gắn cờ cảnh báo trên sổ cái phục vụ hậu kiểm.
- **Đối chiếu toàn vẹn mã băm khi quét mã QR:** Khi người dùng quét tem QR, trang tra cứu tải ảnh gốc, ảnh Grad-CAM và phiếu chứng nhận từ IPFS để tính lại mã băm và so khớp trực tiếp với dấu vân tay lưu trên sổ cái.

## Kiến trúc hệ thống, AI phân loại và tổ chức mạng

- **Kiến trúc năm lớp:** (1) Thu thập dữ liệu trên giao diện web tối giản, chụp ảnh mẫu rau và quét QR; (2) Lưu trữ ngoài chuỗi gồm **IPFS** lưu ảnh rau củ, bản đồ nhiệt Grad-CAM, phiếu kiểm định và **PostgreSQL** lưu dữ liệu nghiệp vụ chi tiết [@benet2014]; (3) Sổ cái **Hyperledger Fabric 2.5 LTS** gồm định danh MSP, hợp đồng thông minh và đồng thuận Raft [@androulaki2018; @fabric_docs2025]; (4) Tầng ứng dụng, cổng API và dịch vụ **AI thị giác máy tính** phân loại ngoại quan thành ba mức (**Loại 1**, **Loại 2**, **Loại bỏ**) kèm bản đồ nhiệt **Grad-CAM** [@howard2019; @selvaraju2017]; (5) Tầng truy xuất người dùng gồm tem mã QR TCVN 13275:2020 và trang tra cứu công khai không cần đăng nhập.

![Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ](../../assets/minh-hoa/chuong-3/kien-truc-5-lop.png){#fig:kien-truc-5-lop width=12}

- **Phân tách dữ liệu và tổ chức mạng:** Ba tổ chức cùng đồng vận hành nút mạng trên **một kênh dùng chung `greentrace`** để đồng bộ lịch sử truy xuất và kiểm chứng chéo; thông tin thương mại nội bộ được quản lý ngoài chuỗi tại PostgreSQL nhằm tránh đưa lên sổ cái chung. Trên ứng dụng web thử nghiệm cục bộ, sổ cái chỉ lưu mã lô, trạng thái, hạng chất lượng, cờ cảnh báo sửa hạng, chữ ký bàn giao hai bên và mã băm SHA-256/CID, giữ bản ghi gọn nhẹ nhưng vẫn đối chiếu được tính nguyên vẹn của toàn bộ hồ sơ.
