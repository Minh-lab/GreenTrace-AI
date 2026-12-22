# Kết quả đánh giá và thảo luận

## Kịch bản minh họa lô rau cải ngọt VietGAP

Xét lô **rau cải ngọt VietGAP** mã `RC-HTX01-20261115-01` (200 kg) đi qua năm chặng: HTX thu hoạch → cơ sở sơ chế đóng 400 gói (0,5 kg/gói) dán tem QR → xe lạnh 6 °C vận chuyển 3 giờ → hai cửa hàng bán lẻ → người tiêu dùng quét mã QR. Mọi chuyển giao đều có xác nhận hai bên, log nhiệt độ và ảnh/VietGAP lưu off-chain kèm mã băm, giá bán tách sang kênh riêng. Khi phát hiện mẫu rau vượt ngưỡng dư lượng thuốc bảo vệ thực vật tại cửa hàng thứ nhất, cơ quan kiểm định quét QR tra ngược mã lô trên kênh chung và gọi `KichHoatThuHoi` để khoanh vùng ngừng bán đúng 400 gói thuộc lô sự cố (không ảnh hưởng các lô rau sạch khác) đồng thời hiển thị cảnh báo đỏ cho người mua.

## So sánh, tính khả thi và giới hạn

Table: So sánh mô hình đề xuất với hệ thống truy xuất truyền thống {#tbl:so-sanh-truyen-thong}
| Tiêu chí | Sổ giấy / Excel | CSDL tập trung | Mô hình đề xuất (Fabric + IPFS + QR) |
|---|---|---|---|
| Minh bạch & chống sửa | Rất thấp, rời rạc | Trung bình; admin sửa được | Cao, đa bên đồng bộ và khóa mã băm |
| Tốc độ truy tìm sự cố | Rất chậm (nhiều ngày) | Nhanh nhưng dễ đứt đoạn | Rất nhanh theo mã lô trên sổ cái chung |
| Bảo mật kinh doanh | Cao (nội bộ) | Rủi ro lộ máy chủ trung tâm | Cao nhờ tách kênh riêng (kenh-thuong-mai) |
| Chi phí & vận hành | Rất thấp / Đơn giản | Trung bình | Cao hơn, cần liên minh phối hợp |

- **Tính khả thi:** Công nghệ đều mã nguồn mở và tương thích Thông tư số 02/2024/TT-BKHCN [@tt02_2024]. Do rau củ biên lợi nhuận mỏng, mô hình chỉ khả thi về kinh tế khi **chia sẻ chi phí hạ tầng ở cấp liên minh** và **ưu tiên phân khúc rau sạch, VietGAP** [@pham2020; @tasic2025]; cán bộ HTX làm đầu mối hỗ trợ nông dân nhập liệu trên biểu mẫu tối giản [@behnke2020].
- **Giới hạn:** Blockchain không ngăn được đánh tráo vật lý hoặc sao chép tem QR tĩnh và vẫn phụ thuộc độ trung thực dữ liệu nhập ban đầu (Oracle), nên phải kết hợp giám sát HTX và kiểm tra mẫu đột xuất. Đánh giá hiện dừng ở mức định tính, chưa có số liệu đo hiệu năng (TPS) và chi phí thực địa.
